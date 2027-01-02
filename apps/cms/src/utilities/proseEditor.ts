import {
  lexicalEditor,
  ParagraphFeature,
  HeadingFeature,
  BoldFeature,
  ItalicFeature,
  UnorderedListFeature,
  OrderedListFeature,
  LinkFeature,
  FixedToolbarFeature,
  InlineToolbarFeature,
  UnderlineFeature,
  StrikethroughFeature,
  BlockquoteFeature,
  AlignFeature,
  IndentFeature,
  HorizontalRuleFeature,
  UploadFeature,
  BlocksFeature,
} from "@payloadcms/richtext-lexical";
import { contentBlocks } from "../globals/featured";

const proseFeatures = [
  ParagraphFeature(),
  HeadingFeature({ enabledHeadingSizes: ["h2", "h3"] }),
  BoldFeature(),
  ItalicFeature(),
  UnorderedListFeature(),
  OrderedListFeature(),
  LinkFeature({ enabledCollections: [] }),
  FixedToolbarFeature(),
  InlineToolbarFeature(),
  BlocksFeature({ blocks: contentBlocks() }),
];

export const proseEditor = lexicalEditor({ features: proseFeatures });

export const fullEditor = lexicalEditor({
  features: [
    ...proseFeatures,
    UnderlineFeature(),
    StrikethroughFeature(),
    BlockquoteFeature(),
    AlignFeature(),
    IndentFeature(),
    HorizontalRuleFeature(),
    UploadFeature({ enabledCollections: ["media"] }),
  ],
});
