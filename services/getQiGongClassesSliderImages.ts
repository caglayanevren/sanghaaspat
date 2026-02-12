import { getRecordMap, mapImageUrl } from '@/lib/notionapi';
import { Post } from '@/types/post';
import { Block } from 'notion-types';
import {
    getSafe,
    buildPropertyMap,
    NotionSchemaField,
    NotionPageRecord,
} from './services-func';


export async function getAllImagesFromQiGongClassesSlider(): Promise<Post[]> {
    const allImages: Post[] = [];

    const recordMap = await getRecordMap(process.env.QIGONG_CLASSES_SLIDER_ID!);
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
        return allImages;
    }

    const propertyMap = buildPropertyMap(schema);

    // ----- Iterate blocks -----
    const rawBlock = block as Record<string, { value?: { value?: NotionPageRecord } }>;

    Object.keys(rawBlock ?? {}).forEach((pageId) => {
        const page = rawBlock?.[pageId]?.value?.value;

        if (!page || page.type === 'collection_view') return;
        if (page.type !== 'page') return;

        const properties = page.properties;
        if (!properties || !propertyMap['Image']) return;
        if (!properties || !propertyMap['Published']) return;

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

        const id = pageId;
        const imageid = getSafe(
            () => (((properties[propertyMap['ImageId']] as unknown[] | undefined)?.[0] as unknown[] | undefined)?.[0] as string),
            ''
        );
        const images = getSafe(
            () =>
                (((((properties[propertyMap['Image']] as unknown[] | undefined)?.[0] as unknown[] | undefined)?.[1] as unknown[] | undefined)?.[0] as unknown[] | undefined)?.[1] as string),
            ''
        );
        const published = getSafe(
            () => (((properties[propertyMap['Published']] as unknown[] | undefined)?.[0] as unknown[] | undefined)?.[0] as string),
            'No'
        ) === 'Yes';

        allImages.push({
            id,
            imageid: imageid || '',
            imageurl: mapImageUrl(images, page as unknown as Block) || '',
            published,
            lastEditedAt,
            slug: '',
            title: '',
            language: '',
            cover: '',
            date: ''
        });

    });

    return allImages;
}
