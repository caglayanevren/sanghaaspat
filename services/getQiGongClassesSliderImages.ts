import { getRecordMap, mapImageUrl } from '@/lib/notionapi';
import { Post } from '@/types/post';
import { getSafe, buildPropertyMap } from './services-func';


export async function getAllImagesFromQiGongClassesSlider(): Promise<Post[]> {
    const allImages: Post[] = [];

    const recordMap = await getRecordMap(process.env.QIGONG_CLASSES_SLIDER_ID!);
    const { block, collection } = recordMap;

    // ----- Schema & property map -----
    const rawCollection: any = collection as any;
    const collectionId = Object.keys(rawCollection ?? {})[0];
    const schema = rawCollection?.[collectionId]?.value?.value?.schema ?? {};

    if (!schema || Object.keys(schema).length === 0) {
        console.error('Notion schema not found or empty:', collection);
        return allImages;
    }

    const propertyMap = buildPropertyMap(schema);

    // ----- Iterate blocks -----
    const rawBlock: any = block as any;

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
        .filter(Boolean);

        dates.push(page.last_edited_time);
        dates.sort((a: number, b: number) => b - a);
        const lastEditedAt = dates[0];

        const id = pageId;
        const imageid = getSafe(() => properties[propertyMap['ImageId']][0][0], '');
        const images = getSafe(() => properties[propertyMap['Image']][0][1][0][1], '');
        const published = getSafe(() => properties[propertyMap['Published']][0][0], 'No') === 'Yes';

        allImages.push({
            id,
            imageid: imageid || '',
            imageurl: mapImageUrl(images, page) || '',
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
