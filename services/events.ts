import { getRecordMap, mapImageUrl } from '@/libs/notion';
import { Post } from '@/types/post';
import { getSafe, buildPropertyMap, parseNotionDate } from './services-func';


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
  const rawCollection: any = collection as any;
  const collectionId = Object.keys(rawCollection ?? {})[0];
  const schema = rawCollection?.[collectionId]?.value?.value?.schema ?? {};

  if (!schema || Object.keys(schema).length === 0) {
    console.error('Notion schema not found or empty:', collection);
    return allPosts;
  }

  const propertyMap = buildPropertyMap(schema);

  // ----- Iterate blocks -----
  const rawBlock: any = block as any;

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
      .filter(Boolean);

    dates.push(page.last_edited_time);
    dates.sort((a: number, b: number) => b - a);
    const lastEditedAt = dates[0];

    // ----- Safe property extraction -----
    const slug = getSafe(() => properties[propertyMap['Slug']][0][0], '');
    const title = getSafe(() => properties[propertyMap['Page']][0][0], '');
    const language = getSafe(() => properties[propertyMap['Lang']][0][0], 'en');
    const published = getSafe(() => properties[propertyMap['Published']][0][0], 'No') === 'Yes';
    const cover = getSafe(() => properties[propertyMap['Cover']][0][1][0][1], '');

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
      cover: mapImageUrl(cover, page) || '',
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
