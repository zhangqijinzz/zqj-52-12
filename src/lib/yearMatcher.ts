export interface YearMatchResult {
  matched: boolean;
  exact: boolean;
  year?: number;
  yearRange?: { start: number; end: number };
  isFuzzy: boolean;
  fuzzyType?: 'decade' | 'approx' | 'partial' | 'era';
  displayText: string;
  warning?: string;
}

export interface RelatedItems<T> {
  items: T[];
  matchInfo: YearMatchResult;
}

const ERA_MAP: Record<string, { start: number; end: number; name: string }> = {
  '建国初': { start: 1949, end: 1956, name: '建国初期' },
  '大跃进': { start: 1958, end: 1960, name: '大跃进时期' },
  '文革': { start: 1966, end: 1976, name: '文化大革命时期' },
  '改革开放': { start: 1978, end: 1990, name: '改革开放初期' },
  '八十年代': { start: 1980, end: 1989, name: '八十年代' },
  '九十年代': { start: 1990, end: 1999, name: '九十年代' },
  '千禧年': { start: 2000, end: 2001, name: '千禧年前后' },
  '新世纪初': { start: 2000, end: 2010, name: '新世纪初' },
};

export function parseYear(yearStr: string | undefined): YearMatchResult {
  if (!yearStr || yearStr.trim() === '') {
    return {
      matched: false,
      exact: false,
      isFuzzy: false,
      displayText: '未填写年份',
      warning: '该记录未填写年份，无法按时间关联',
    };
  }

  const trimmed = yearStr.trim();

  const exactMatch = trimmed.match(/^(\d{4})$/);
  if (exactMatch) {
    const year = parseInt(exactMatch[1], 10);
    return {
      matched: true,
      exact: true,
      year,
      isFuzzy: false,
      displayText: `${year}年`,
    };
  }

  const partialMatch = trimmed.match(/^(\d{3})0?s?$/);
  if (partialMatch) {
    const decade = parseInt(partialMatch[1], 10) * 10;
    return {
      matched: true,
      exact: false,
      yearRange: { start: decade, end: decade + 9 },
      isFuzzy: true,
      fuzzyType: 'decade',
      displayText: `${decade}年代`,
      warning: `该记录仅标注了年代，已按 ${decade}-${decade + 9} 年范围匹配`,
    };
  }

  const approxMatch = trimmed.match(/^(约|大约|大概|左右|前后)(\d{4})年?$/);
  if (approxMatch) {
    const year = parseInt(approxMatch[2], 10);
    return {
      matched: true,
      exact: false,
      yearRange: { start: year - 2, end: year + 2 },
      isFuzzy: true,
      fuzzyType: 'approx',
      displayText: `约${year}年`,
      warning: `该记录为约数年份，已按 ${year - 2}-${year + 2} 年范围近似匹配`,
    };
  }

  const yearWithApprox = trimmed.match(/^(\d{4})年?(约|大约|大概|左右|前后)$/);
  if (yearWithApprox) {
    const year = parseInt(yearWithApprox[1], 10);
    return {
      matched: true,
      exact: false,
      yearRange: { start: year - 2, end: year + 2 },
      isFuzzy: true,
      fuzzyType: 'approx',
      displayText: `${year}年前后`,
      warning: `该记录为约数年份，已按 ${year - 2}-${year + 2} 年范围近似匹配`,
    };
  }

  const partialYearMatch = trimmed.match(/^(\d{2})年代$/);
  if (partialYearMatch) {
    const decadePart = parseInt(partialYearMatch[1], 10);
    const century = decadePart < 50 ? 2000 : 1900;
    const decade = century + decadePart;
    return {
      matched: true,
      exact: false,
      yearRange: { start: decade, end: decade + 9 },
      isFuzzy: true,
      fuzzyType: 'decade',
      displayText: `${decadePart}年代`,
      warning: `该记录仅标注了年代，已按 ${decade}-${decade + 9} 年范围匹配`,
    };
  }

  const yearWithEra = trimmed.match(/^(\d{4})年?(初|末|中期|中)$/);
  if (yearWithEra) {
    const year = parseInt(yearWithEra[1], 10);
    const era = yearWithEra[2];
    let range: { start: number; end: number };
    if (era === '初') {
      range = { start: year, end: year + 2 };
    } else if (era === '末') {
      range = { start: year - 2, end: year };
    } else {
      range = { start: year - 1, end: year + 1 };
    }
    return {
      matched: true,
      exact: false,
      yearRange: range,
      isFuzzy: true,
      fuzzyType: 'partial',
      displayText: `${year}年${era}`,
      warning: `该记录为模糊年份，已按 ${range.start}-${range.end} 年范围近似匹配`,
    };
  }

  for (const [keyword, era] of Object.entries(ERA_MAP)) {
    if (trimmed.includes(keyword)) {
      return {
        matched: true,
        exact: false,
        yearRange: { start: era.start, end: era.end },
        isFuzzy: true,
        fuzzyType: 'era',
        displayText: era.name,
        warning: `该记录使用了时代描述，已按 ${era.start}-${era.end} 年范围近似匹配`,
      };
    }
  }

  const anyYearMatch = trimmed.match(/(\d{4})/);
  if (anyYearMatch) {
    const year = parseInt(anyYearMatch[1], 10);
    return {
      matched: true,
      exact: false,
      yearRange: { start: year - 1, end: year + 1 },
      isFuzzy: true,
      fuzzyType: 'partial',
      displayText: trimmed,
      warning: `年份格式不规范，已提取 ${year} 年并按 ${year - 1}-${year + 1} 年范围近似匹配`,
    };
  }

  return {
    matched: false,
    exact: false,
    isFuzzy: false,
    displayText: trimmed,
    warning: `无法解析年份"${trimmed}"，无法按时间关联`,
  };
}

export function yearsMatch(
  yearStr1: string | undefined,
  yearStr2: string | undefined
): { matches: boolean; matchInfo: YearMatchResult; compareInfo: YearMatchResult } {
  const parse1 = parseYear(yearStr1);
  const parse2 = parseYear(yearStr2);

  if (!parse1.matched || !parse2.matched) {
    return { matches: false, matchInfo: parse1, compareInfo: parse2 };
  }

  const getRange = (p: YearMatchResult): { start: number; end: number } => {
    if (p.exact && p.year !== undefined) {
      return { start: p.year, end: p.year };
    }
    if (p.yearRange) {
      return p.yearRange;
    }
    return { start: 0, end: 0 };
  };

  const range1 = getRange(parse1);
  const range2 = getRange(parse2);

  const overlaps = range1.start <= range2.end && range2.start <= range1.end;

  return { matches: overlaps, matchInfo: parse1, compareInfo: parse2 };
}

export function findRelatedByYear<T extends { year?: string }>(
  sourceYear: string | undefined,
  items: T[]
): RelatedItems<T> {
  const sourceParse = parseYear(sourceYear);

  if (!sourceParse.matched) {
    return {
      items: [],
      matchInfo: sourceParse,
    };
  }

  const matchedItems: T[] = [];

  for (const item of items) {
    const { matches } = yearsMatch(sourceYear, item.year);
    if (matches) {
      matchedItems.push(item);
    }
  }

  return {
    items: matchedItems,
    matchInfo: sourceParse,
  };
}
