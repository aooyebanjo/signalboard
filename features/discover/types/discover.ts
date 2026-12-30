
/**
 *Categories for discover page, which comprises of technology, developers and locations 
 */
export type DiscoverCategory =
  | "all"
  | "technology"
  | "developers"
  | "locations";

/**
 * Results for technology category
 * @interface DiscoverTechnologyResult
 * @property {string} type - The type of the result
 * @property {string} id - The id of the result
 * @property {string} title - The title of the result
 * @property {string | null} url - The url of the result
 * @property {number} score - The score of the result
 * @property {number} commentCount - The comment count of the result
 */
export interface DiscoverTechnologyResult {
  type: 'technology';

  id: string;
  title: string;
  url: string | null;

  score: number;
  commentCount: number;
};

/**
 * Results for developer category
 * @interface DiscoverDeveloperResult
 * @property {string} type - The type of the result
 * @property {string} id - The id of the result
 * @property {string} username - The username of the result
 * @property {string} avatarUrl - The avatar url of the result
 * @property {string} profileUrl - The profile url of the result
 * @property {string | null} bio - The bio of the result
 */
export interface DiscoverDeveloperResult {
  type: 'developer';

  id: string;
  username: string;
  avatarUrl: string;
  profileUrl: string;
  bio: string | null;
};

/**Results for location category
 * @interface DiscoverLocationResult
 * @property {string} type - The type of the result
 * @property {string} id - The id of the result
 * @property {string} name - The name of the result
 * @property {string} formattedAddress - The formatted address of the result
 * @property {number} latitude - The latitude of the result
 * @property {number} longitude - The longitude of the result
 */
export interface DiscoverLocationResult {
  type: 'location';

  id: string;
  name: string;
  formattedAddress: string;

  latitude: number;
  longitude: number;
};

/**Union type for all discover results
 *cover DiscoverResult
 * @property {DiscoverDeveloperResult | DiscoverLocationResult | DiscoverTechnologyResult} - The type of the result
 */
export type DiscoverResult =
  | DiscoverDeveloperResult
  | DiscoverLocationResult
  | DiscoverTechnologyResult;

/**Search params for discover page
 * @interface DiscoverSearchParams
 * @property {string} query - The query for the search
 * @property {DiscoverCategory} category - The category for the search
 * @property {number} page - The page for the search
 */
export interface DiscoverSearchParams {
  query: string;
  category: DiscoverCategory;
  page?: number
}; 

/**Search response for discover page
 * @interface DiscoverSearchResponse
 * @property {T[]} results - The results of the search
 * @property {boolean} hasMore - Whether there are more results
 * @property {string | null} nextCursor - The cursor for the next page
 */
export interface DiscoverSearchResponse<T extends DiscoverResult = DiscoverResult> {
  results: T[];
  hasMore: boolean;
  nextCursor: string | null;
};


/**
 * Source category for discover page, which is all except all
 */
export type DiscoverSourceCategory = Exclude<
  DiscoverCategory,
  "all"
>;

/**
 * Infinite search params for discover page
 * @interface DiscoverInfiniteSearchParams
 * @property {string} query - The query for the search
 * @property {DiscoverSourceCategory} category - The category for the search
 */
export interface DiscoverInfiniteSearchParams {
  query: string;
  category: DiscoverSourceCategory;
};
