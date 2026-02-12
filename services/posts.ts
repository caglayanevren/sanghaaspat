import { getRecordMap, mapImageUrl } from '@/libs/notion';
import { Post } from '@/types/post';
import { Block } from 'notion-types';
import {
  getSafe,
  buildPropertyMap,
  NotionSchemaField,
  NotionPageRecord,
} from './services-func';

export async function getAllPostsFromNotion(): Promise<Post[]> {
    const allPosts: Post[] = [];
    const recordMap = await getRecordMap(process.env.NOTION_DATABASE_ID!);
    const { block, collection } = recordMap;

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

    if (!page) return;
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

    const slug = getSafe(
      () => (((properties[propertyMap['Slug']] as unknown[] | undefined)?.[0] as unknown[] | undefined)?.[0] as string),
      ''
    );
    const title = getSafe(
      () => (((properties[propertyMap['Page']] as unknown[] | undefined)?.[0] as unknown[] | undefined)?.[0] as string),
      ''
    );
    //const categories = getSafe(() => properties[propertyMap['Category']][0][0].split(','), '');
    const cover = getSafe(
      () =>
        (((((properties[propertyMap['Cover']] as unknown[] | undefined)?.[0] as unknown[] | undefined)?.[1] as unknown[] | undefined)?.[0] as unknown[] | undefined)?.[1] as string),
      ''
    );
    const date = getSafe(
      () =>
        (((((properties[propertyMap['Date']] as unknown[] | undefined)?.[0] as unknown[] | undefined)?.[1] as unknown[] | undefined)?.[0] as unknown[] | undefined)?.[1] as { start_date?: string })?.start_date ?? '',
      ''
    );
    const published = getSafe(
      () => (((properties[propertyMap['Published']] as unknown[] | undefined)?.[0] as unknown[] | undefined)?.[0] as string),
      'No'
    ) === 'Yes';

        //const { startDate } = parseNotionDate(
        //  properties,
        //  propertyMap['Date'],
        //  'en'
        //);

        allPosts.push({
           id: pageId,
           title,
           slug,
           cover: mapImageUrl(cover, page as unknown as Block) || '',
           date,
           published,
           lastEditedAt,
           language: '',
           imageid: '',
           imageurl: ''
       });
       
    });

    return allPosts;
}
