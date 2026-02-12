import { Interval, DateTime } from 'luxon';

export type NotionSchemaField = {
  name?: string;
};

export type NotionProperties = Record<string, unknown>;

export type NotionPageRecord = {
  type?: string;
  properties?: Record<string, unknown[]>;
  content?: string[];
  last_edited_time?: number;
  id?: string;
  parent_table?: string;
};

type NotionDateObject = {
  type?: string;
  start_date?: string;
  start_time?: string;
  end_date?: string;
  end_time?: string;
};

/**
 * Safely extract nested values from Notion record maps.
 */
export function getSafe<T = unknown>(fn: () => T, fallback: T): T {
  try {
    const value = fn();
    return value === undefined || value === null ? fallback : value;
  } catch {
    return fallback;
  }
}

/**
 * Build property map from Notion schema.
 */
export function buildPropertyMap(schema: Record<string, NotionSchemaField>): Record<string, string> {
  return Object.entries(schema).reduce((acc, [key, value]) => {
    if (value?.name) acc[value.name] = key;
    return acc;
  }, {} as Record<string, string>);
}

/**
 * Parse Notion date property into human-readable string.
 */
export function parseNotionDate(
  properties: NotionProperties,
  propertyKey: string | undefined,
  language: string
): { date: string; startDate?: string } {
  if (!propertyKey || !properties?.[propertyKey]) {
    return {
      date: DateTime.now().toLocaleString(DateTime.DATE_FULL, { locale: language }),
    };
  }

  const dateObj = (
    ((((properties[propertyKey] as unknown[] | undefined)?.[0] as unknown[] | undefined)?.[1] as unknown[] | undefined)?.[0] as unknown[] | undefined)?.[1] as
      | NotionDateObject
      | undefined
  );
  if (!dateObj) {
    return {
      date: DateTime.now().toLocaleString(DateTime.DATE_FULL, { locale: language }),
    };
  }

  const { type, start_date, start_time, end_date, end_time } = dateObj;
  const format = {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  } as const;

  let date = '';

  switch (type) {
    case 'date':
      if (!start_date) break;
      date = DateTime.fromISO(start_date).toLocaleString(DateTime.DATE_FULL, {
        locale: language,
      });
      break;
    case 'datetime':
      if (!start_date || !start_time) break;
      date = DateTime.fromISO(`${start_date}T${start_time}`).toLocaleString(format, {
        locale: language,
      });
      break;
    case 'daterange':
      if (!start_date || !end_date) break;
      date = Interval.fromISO(`${start_date}/${end_date}`).toLocaleString(
        DateTime.DATE_FULL,
        { locale: language }
      );
      break;
    case 'datetimerange':
      if (!start_date || !start_time || !end_date || !end_time) break;
      date = Interval.fromISO(
        `${start_date}T${start_time}/${end_date}T${end_time}`
      ).toLocaleString(format, { locale: language });
      break;
    default:
      date = DateTime.now().toLocaleString(DateTime.DATE_FULL, { locale: language });
  }

  return { date, startDate: start_date };
}
