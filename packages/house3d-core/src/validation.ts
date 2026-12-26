import { furnitureBuilders } from './furniture/index';
import type { CellarVariantOption, HousePlan, HouseOffsetVariantOption, VariantConfig, VariantOption } from './types';
export function validateHausKonfiguration(config: HousePlan, label: string, furnitureTypes: ReadonlySet<string>): HousePlan {
  const errors: string[] = [];
  const fail = (message: string): number => errors.push(message);
  const isFiniteNumber = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value);
  const isPositive = (value: unknown): boolean => isFiniteNumber(value) && value > 0;
  const isNonNegative = (value: unknown): boolean => isFiniteNumber(value) && value >= 0;
  const checkPositiveFields = (item: Record<string, unknown>, fields: string[], context: string): void => {
    fields.forEach(field => {
      if (!isPositive(item[field])) fail(`${context}: '${field}' must be a positive finite number`);
    });
  };

  if (!config || typeof config !== 'object') {
    throw new Error(`${label}: configuration must be an object`);
  }

  (['ground', 'upper'] as const).forEach(floor => {
    (['floors', 'furniture', 'labels', 'windows', 'doors'] as const).forEach(section => {
      if (!Array.isArray(config[section]?.[floor])) {
        fail(`${label}: ${section}.${floor} must be an array`);
      }
    });
  });

  const variants: VariantConfig = config.variants || {};
  (Object.entries(variants) as Array<[string, Array<CellarVariantOption | HouseOffsetVariantOption | VariantOption>]>).forEach(([category, options]) => {
    if (!Array.isArray(options) || !options.length) {
      fail(`${label}: variants.${category} must be a non-empty array`);
      return;
    }
    const ids = new Set<string>();
    let enabledCount = 0;
    options.forEach(option => {
      if (!option.id || typeof option.id !== 'string') fail(`${label}: variants.${category} contains an option without id`);
      if (ids.has(option.id)) fail(`${label}: variants.${category} has duplicate id '${option.id}'`);
      ids.add(option.id);
      if (typeof option.label !== 'string' || !option.label) fail(`${label}: variants.${category}.${option.id} needs a label`);
      if (typeof option.enabled !== 'boolean') fail(`${label}: variants.${category}.${option.id}.enabled must be boolean`);
      if (option.enabled) enabledCount++;
    });
    if (enabledCount !== 1) fail(`${label}: variants.${category} must have exactly one enabled option`);
  });

  (['ground', 'upper'] as const).forEach(floor => {
    const names = new Set<string>();
    (config.furniture?.[floor] || []).forEach((row, index) => {
      const context = `${label}: furniture.${floor}[${index}] '${row.name || '?'}'`;
      if (typeof row.name !== 'string' || !row.name) fail(`${context}: name is required`);
      else if (names.has(row.name)) fail(`${context}: duplicate name`);
      else names.add(row.name);
      if (!isFiniteNumber(row.x) || !isFiniteNumber(row.y)) fail(`${context}: x/y must be finite numbers`);
      checkPositiveFields(row, ['width', 'depth', 'height'], context);
      if (row.baseHeight !== undefined && !isNonNegative(row.baseHeight)) fail(`${context}: baseHeight must be non-negative`);
      if (row.baseHeight !== undefined && row.height <= row.baseHeight) fail(`${context}: height must exceed baseHeight`);
      if (row.rotation !== undefined && ![0, 90, 180, 270].includes(row.rotation)) {
        fail(`${context}: rotation must be 0, 90, 180 or 270`);
      }
      if (typeof row.type !== 'string' || !row.type) fail(`${context}: type is required`);
      else if (!furnitureTypes.has(row.type)) fail(`${context}: unknown furniture type '${row.type}'`);
      const variant = row.variant;
      if (variant) {
        const category = variants[variant.category] as VariantOption[] | undefined;
        if (!category) fail(`${context}: unknown variant category '${variant.category}'`);
        else if (!category.some(option => option.id === variant.id)) {
          fail(`${context}: unknown variant id '${variant.category}/${variant.id}'`);
        }
      }
    });

    (config.windows?.[floor] || []).forEach((window, index) => {
      const context = `${label}: windows.${floor}[${index}]`;
      checkPositiveFields(window, ['width', 'depth', 'height'], context);
      if (!isFiniteNumber(window.x) || !isFiniteNumber(window.y)) fail(`${context}: x/y must be finite numbers`);
      if (!isNonNegative(window.sill)) fail(`${context}: sill must be non-negative`);
    });

    (config.doors?.[floor] || []).forEach((door, index) => {
      const context = `${label}: doors.${floor}[${index}]`;
      if (!['horizontal', 'vertical'].includes(door.axis)) fail(`${context}: axis must be horizontal or vertical`);
      checkPositiveFields(door, ['width'], context);
      if (!isNonNegative(door.start)) fail(`${context}: start must be a non-negative finite number`);
      if (door.height !== undefined && !isPositive(door.height)) fail(`${context}: height must be positive`);
      if (!isFiniteNumber(door.fixed)) fail(`${context}: fixed must be finite`);
    });

    (config.labels?.[floor] || []).forEach((item, index) => {
      const context = `${label}: labels.${floor}[${index}]`;
      if (typeof item.text !== 'string' || !item.text) fail(`${context}: text is required`);
      if (!isFiniteNumber(item.x) || !isFiniteNumber(item.y)) fail(`${context}: x/y must be finite numbers`);
    });
  });

  if (errors.length) {
    throw new Error(`Konfiguration '${label}' ist ungültig:\n- ${errors.join('\n- ')}`);
  }
  return config;
}

export function deepFreezeConfig<T>(value: T, seen = new WeakSet<object>()): T {
  if (!value || typeof value !== 'object' || seen.has(value)) return value;
  seen.add(value);
  Object.values(value).forEach((child: unknown) => deepFreezeConfig(child, seen));
  return Object.freeze(value) as T;
}

export function validateAndFreezeHausKonfiguration(config: HousePlan, label: string, furnitureTypes: ReadonlySet<string>): HousePlan {
  validateHausKonfiguration(config, label, furnitureTypes);
  return deepFreezeConfig(config);
}

export const knownFurnitureTypes = new Set(['box', ...Object.keys(furnitureBuilders)]);
