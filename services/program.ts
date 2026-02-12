import { getRecordMap } from '@/libs/notion';
import { Program } from '@/types/program';
import { Block } from 'notion-types';
//import { Post } from '@/types/post';
import {
  getSafe,
  buildPropertyMap,
  NotionSchemaField,
  NotionPageRecord,
} from './services-func';

export async function getAllProgramFromNotion(locale: string): Promise<Program[]> {
    const dbid = locale === 'en' ? process.env.SANGHAASPAT_EN_PROGRAM_DATABASE_ID : locale === 'tr' ? process.env.SANGHAASPAT_TR_PROGRAM_DATABASE_ID : 'lang error';
    const allProgram: Program[] = [];
    const recordMap = await getRecordMap(dbid!);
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
    return allProgram;
  }

  const propertyMap = buildPropertyMap(schema);

  // ----- Iterate blocks -----
  const rawBlock = block as Record<string, { value?: { value?: NotionPageRecord } }>;

  Object.keys(rawBlock ?? {}).forEach((pageId) => {
    const page = rawBlock?.[pageId]?.value?.value;
    if (!page || page.type === 'collection_view') return;
    if (page.type !== 'page') return;

    const properties = page.properties;
    if (!properties || !propertyMap['Sort']) return;
    if (!properties[propertyMap['Sort']]) return;
    if (!properties || !propertyMap['Days']) return;
    if (!properties[propertyMap['Days']]) return;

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
/*
        if(block[pageId].value.value !== undefined) {
            if(block[pageId].value.value.type !== 'collection_view') {
                const { properties, last_edited_time } = block[pageId].value.value;
        
                if (block[pageId].value.value.type === 'page' && properties[propertyMap['Days']] && properties[propertyMap['Sort']]) {
                    const contents = block[pageId].value.value.content || [];
                    const dates = contents.map((content) => {
                        return block[content]?.value?.value?.last_edited_time;
                    });
                    const body = contents.map((content) => {
                        return block[content]?.value.value
                    });
                    dates.push(last_edited_time);
                    dates.sort((a, b) => b - a);
                    const lastEditedAt = dates[0];
                    const id = pageId;
                    }
                    }
                    }
*/
        const sort = Number(
            getSafe(
                () => (((properties[propertyMap['Sort']] as unknown[] | undefined)?.[0] as unknown[] | undefined)?.[0] as string),
                '0'
            )
        );
        const days = getSafe(
            () => (((properties[propertyMap['Days']] as unknown[] | undefined)?.[0] as unknown[] | undefined)?.[0] as string),
            ''
        );
        const published = getSafe(
            () => (((properties[propertyMap['Published']] as unknown[] | undefined)?.[0] as unknown[] | undefined)?.[0] as string),
            'No'
        ) === 'Yes';
        const body = contents.map((content: string) => {
            //console.log("rawBlock?.[content]?.value?.value: XXXXX", rawBlock?.[content]?.value?.value)
            return rawBlock?.[content]?.value?.value as Block | undefined;
        }).filter((value): value is Block => Boolean(value));
        allProgram.push({
            id: pageId,
            sort,
            days,
            body,
            published,
            //classes,
            //time,
            //place,
            lastEditedAt,
        });
    });
    return allProgram;
}
