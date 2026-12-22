"use client";
/* eslint-disable @next/next/no-img-element -- Studio screen: Sanity CDN images sized through their URL. */

import { EditIcon } from "@sanity/icons/Edit";
import { ImagesIcon } from "@sanity/icons/Images";
import { SearchIcon } from "@sanity/icons/Search";
import { SparklesIcon } from "@sanity/icons/Sparkles";
import { TrashIcon } from "@sanity/icons/Trash";
import { UploadIcon } from "@sanity/icons/Upload";
import { Box, Button, Card, Dialog, Flex, Grid, Spinner, Stack, Text, TextInput } from "@sanity/ui";
import { useToast } from "@sanity/ui/toast";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { set, unset, useClient, type ObjectInputProps } from "sanity";
import { apiVersion } from "../env";
import { useEditLanguage } from "../language";
import { useOpenDrawing } from "../tools/drawing/open";
import { useOpenDocument } from "./useOpenDocument";

type Photo = {
  _id: string;
  name: string | null;
  url: string | null;
  sketch: string | null;
  description: { ro?: string; en?: string } | null;
  published: boolean;
};

const FIELDS = `{ _id, name, "url": image.asset->url, "sketch": sketch.asset->url, description, "published": count(*[_id == ^._id && !(_id in path("drafts.**"))]) > 0 }`;
const sized = (url: string, w: number) => `${url}?w=${w}&fit=max&auto=format`;
const fill = { width: "100%", height: "100%", objectFit: "cover", display: "block" } as const;

/**
 * An image of a section: the photo and its drawing side by side. "Choose
 * another" changes only this place; "Edit this image" opens the image itself
 * (crop, short description, drawing, alt text), which changes it everywhere.
 */
export function PhotoInput(props: ObjectInputProps) {
  const id = (props.value as { _ref?: string } | undefined)?._ref;
  const client = useClient({ apiVersion });
  const language = useEditLanguage();
  const openDocument = useOpenDocument();
  const openDrawing = useOpenDrawing();
  const [photo, setPhoto] = useState<Photo | null>(null);
  const [choosing, setChoosing] = useState(false);

  useEffect(() => {
    if (!id) return;
    let current = true;
    const drafts = client.withConfig({ perspective: "drafts" });
    const load = () =>
      drafts
        .fetch<Photo | null>(`*[_id == $id][0]${FIELDS}`, { id })
        .then((p) => current && setPhoto(p))
        .catch(() => undefined);
    load();
    // Follows edits made to the image while this form is open
    const changes = client.listen(`*[_id in [$id, "drafts." + $id]]`, { id }, { visibility: "query", includeResult: false }).subscribe({ next: load, error: () => undefined });
    return () => {
      current = false;
      changes.unsubscribe();
    };
  }, [client, id]);

  const shown = id && photo?._id.replace(/^drafts\./, "") === id ? photo : null;
  const caption = shown?.description?.[language] || shown?.description?.ro;

  return (
    <Stack gap={3}>
      {id && (
        <Card border radius={2} padding={2}>
          <Stack gap={3}>
            <Grid gridTemplateColumns={2} gap={2}>
              <Frame src={shown?.url} empty="…" label="Photo" />
              <Frame src={shown?.sketch} empty={shown ? "No drawing yet" : "…"} label="Drawing" />
            </Grid>
            <Box paddingX={1}>
              <Text size={1} muted={!caption}>
                {shown ? caption || "No short description yet" : "Loading…"}
              </Text>
            </Box>
            <Flex gap={2} wrap="wrap">
              <Button fontSize={1} mode="ghost" icon={EditIcon} text="Edit this image" onClick={() => openDocument("photo", id)} />
              {shown && !shown.sketch && <Button fontSize={1} mode="ghost" icon={SparklesIcon} text="Make a drawing" onClick={() => openDrawing(id)} />}
            </Flex>
            {shown && !shown.published && (
              <Card tone="caution" padding={3} radius={2}>
                <Text size={1}>This image is new and not published yet. Open it, add its alt text and publish it before this page.</Text>
              </Card>
            )}
          </Stack>
        </Card>
      )}
      {!props.readOnly && (
        <Flex gap={2}>
          <Button fontSize={1} mode={id ? "ghost" : "default"} icon={ImagesIcon} text={id ? "Choose another" : "Choose an image"} onClick={() => setChoosing(true)} />
          {id && <Button fontSize={1} mode="bleed" tone="critical" icon={TrashIcon} text="Remove" onClick={() => props.onChange(unset())} />}
        </Flex>
      )}
      {choosing && (
        <PhotoPicker
          selected={id}
          onClose={() => setChoosing(false)}
          onChoose={(p) => {
            // An image that is still a draft is linked weakly until it is published, as the Studio does itself
            const weak = p.published ? {} : { _weak: true, _strengthenOnPublish: { type: "photo" } };
            const key = (props.value as { _key?: string } | undefined)?._key;
            props.onChange(set({ _type: "reference", _ref: p._id.replace(/^drafts\./, ""), ...weak, ...(key ? { _key: key } : {}) }));
            setChoosing(false);
          }}
        />
      )}
    </Stack>
  );
}

function Frame({ src, empty, label }: { src?: string | null; empty: string; label: string }) {
  return (
    <Card tone="transparent" radius={2} overflow="hidden" style={{ aspectRatio: "4 / 3" }}>
      {src ? (
        <img src={sized(src, 480)} alt={label} style={fill} />
      ) : (
        <Flex align="center" justify="center" height="fill">
          <Text size={1} muted>
            {empty}
          </Text>
        </Flex>
      )}
    </Card>
  );
}

/** The image library as a grid to pick from, with a place to upload a new photo. */
function PhotoPicker({ selected, onChoose, onClose }: { selected?: string; onChoose: (photo: Photo) => void; onClose: () => void }) {
  const client = useClient({ apiVersion });
  const toast = useToast();
  const dialogId = useId();
  const file = useRef<HTMLInputElement>(null);
  const [photos, setPhotos] = useState<Photo[] | null>(null);
  const [query, setQuery] = useState("");
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    client
      .withConfig({ perspective: "drafts" })
      .fetch<Photo[]>(`*[_type == "photo"] | order(name asc)${FIELDS}`)
      .then(setPhotos, (e: Error) => {
        setPhotos([]);
        toast.push({ status: "error", title: "Could not load the images", description: e.message });
      });
  }, [client, toast]);

  const upload = useCallback(
    async (chosen: File) => {
      setUploading(true);
      try {
        const asset = await client.assets.upload("image", chosen, { filename: chosen.name });
        const name = chosen.name.replace(/\.[^.]+$/, "");
        const doc = await client.create({
          _id: `drafts.${crypto.randomUUID()}`,
          _type: "photo",
          name,
          image: { _type: "image", asset: { _type: "reference", _ref: asset._id } },
        });
        onChoose({ _id: doc._id, name, url: asset.url, sketch: null, description: null, published: false });
      } catch (e) {
        toast.push({ status: "error", title: "Upload failed", description: (e as Error).message });
        setUploading(false);
      }
    },
    [client, onChoose, toast],
  );

  const words = query.trim().toLowerCase();
  const list = (photos ?? []).filter((p) => !words || [p.name, p.description?.ro, p.description?.en].some((t) => t?.toLowerCase().includes(words)));

  return (
    <Dialog id={dialogId} header="Choose an image" width={2} onClose={onClose} onClickOutside={onClose}>
      <Stack gap={4} padding={4}>
        <Flex gap={2}>
          <Box flex={1}>
            <TextInput icon={SearchIcon} placeholder="Search images" value={query} onChange={(e) => setQuery(e.currentTarget.value)} />
          </Box>
          <Button mode="ghost" icon={UploadIcon} text="Upload a photo" loading={uploading} onClick={() => file.current?.click()} />
          <input
            ref={file}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            hidden
            onChange={(e) => {
              const chosen = e.currentTarget.files?.[0];
              e.currentTarget.value = "";
              if (chosen) upload(chosen);
            }}
          />
        </Flex>
        {!photos ? (
          <Flex justify="center" padding={5}>
            <Spinner muted />
          </Flex>
        ) : (
          <Grid gridTemplateColumns={[2, 3, 4]} gap={2}>
            {list.map((p) => (
              <Card
                key={p._id}
                as="button"
                radius={2}
                border
                padding={1}
                tone={p._id.replace(/^drafts\./, "") === selected ? "primary" : "default"}
                onClick={() => onChoose(p)}
                style={{ cursor: "pointer", textAlign: "left" }}
              >
                <Stack gap={2}>
                  <Frame src={p.url} empty="No photo" label="" />
                  <Box paddingX={1} paddingBottom={1}>
                    <Text size={1} textOverflow="ellipsis">
                      {p.name || "Untitled"}
                    </Text>
                  </Box>
                </Stack>
              </Card>
            ))}
          </Grid>
        )}
        {photos && !list.length && (
          <Text size={1} muted>
            No images found.
          </Text>
        )}
      </Stack>
    </Dialog>
  );
}
