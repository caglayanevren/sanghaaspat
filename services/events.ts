import { getRecordMap, mapImageUrl } from '@/libs/notion';
import { Post } from '@/types/post';
import { Block } from 'notion-types';
import {
  getSafe,
  buildPropertyMap,
  parseNotionDate,
  NotionSchemaField,
  NotionPageRecord,
} from './services-func';


export async function getAllPostsFromNotion(): Promise<Post[]> {
  const allPosts: Post[] = [];
  let block: unknown;
  let collection: unknown;
  try {
    const recordMap = await getRecordMap(process.env.NOTION_DATABASE_ID!);
    block = recordMap.block;
    collection = recordMap.collection;
  } catch (error) {
    console.error('Failed to fetch posts from Notion:', error);
    return allPosts;
  }

  // ----- Schema & property map -----
  const rawCollection = collection as Record<
    string,
    { value?: { value?: { schema?: Record<string, NotionSchemaField> } } }
  >;
  const collectionId = Object.keys(rawCollection ?? {})[0];
  const schema = rawCollection?.[collectionId]?.value?.value?.schema ?? {};

  if (!schema || Object.keys(schema).length === 0) {
    console.error('Notion schema not found or empty:', collection);
    return allPosts;
  }

  const propertyMap = buildPropertyMap(schema);

  // ----- Iterate blocks -----
  const rawBlock = block as Record<string, { value?: { value?: NotionPageRecord } }>;

  Object.keys(rawBlock ?? {}).forEach((pageId) => {
    const page = rawBlock?.[pageId]?.value?.value;

    if (!page || page.type === 'collection_view_page') return;
    if (page.type !== 'page') return;

    const properties = page.properties;
    if (!properties || !propertyMap['Slug']) return;
    if (!properties[propertyMap['Slug']]) return;

    // ----- Last edited date -----
    const contents = page.content || [];
    const dates = contents
      .map((content: string) => rawBlock?.[content]?.value?.value?.last_edited_time)
      .filter((editedAt): editedAt is number => typeof editedAt === 'number');

    if (typeof page.last_edited_time === 'number') {
      dates.push(page.last_edited_time);
    }
    dates.sort((a: number, b: number) => b - a);
    const lastEditedAt = dates[0] ?? Date.now();

    // ----- Safe property extraction -----
    const slug = getSafe(
      () => (((properties[propertyMap['Slug']] as unknown[] | undefined)?.[0] as unknown[] | undefined)?.[0] as string),
      ''
    );
    const title = getSafe(
      () => (((properties[propertyMap['Page']] as unknown[] | undefined)?.[0] as unknown[] | undefined)?.[0] as string),
      ''
    );
    const language = getSafe(
      () => (((properties[propertyMap['Lang']] as unknown[] | undefined)?.[0] as unknown[] | undefined)?.[0] as string),
      'en'
    );
    const published = getSafe(
      () => (((properties[propertyMap['Published']] as unknown[] | undefined)?.[0] as unknown[] | undefined)?.[0] as string),
      'No'
    ) === 'Yes';
    const cover = getSafe(
      () =>
        (((((properties[propertyMap['Cover']] as unknown[] | undefined)?.[0] as unknown[] | undefined)?.[1] as unknown[] | undefined)?.[0] as unknown[] | undefined)?.[1] as string),
      ''
    );

    const { date, startDate } = parseNotionDate(
      properties,
      propertyMap['Date'],
      language
    );

    allPosts.push({
      id: pageId,
      title,
      slug,
      language,
      cover: mapImageUrl(cover, page as unknown as Block) || '',
      date,
      published,
      lastEditedAt,
      imageid: '',
      imageurl: '',
      startDate,
    });
  });

  return allPosts;
}
