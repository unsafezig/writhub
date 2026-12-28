// lovable-skill: expo-backend-api@14. Generated from src/routes/api/public/ by `bun run gen:api`; do not edit.
import { api, setTokenProvider } from "./lovable-api";
import { getAccessToken } from "./api-auth";

export { ApiError } from "./lovable-api";

setTokenProvider(getAccessToken);

// An enum value in a response that this build was not generated with reaches screens as this literal.
export const UNKNOWN_ENUM_VALUE = "__unknown__";

interface EnumShape {
  enum?: unknown[];
  props?: Record<string, EnumShape>;
  items?: EnumShape;
  anyOf?: Record<string, EnumShape>;
}

function _knownEnums(value: unknown, shape: EnumShape): unknown {
  if (shape.enum) return shape.enum.includes(value) ? value : UNKNOWN_ENUM_VALUE;
  if (shape.anyOf) {
    const branch = shape.anyOf[value === null ? "null" : Array.isArray(value) ? "array" : typeof value];
    return branch ? _knownEnums(value, branch) : value;
  }
  if (Array.isArray(value)) {
    const items = shape.items;
    return items ? value.map((item) => _knownEnums(item, items)) : value;
  }
  if (value !== null && typeof value === "object" && shape.props) {
    const record = value as Record<string, unknown>;
    for (const [key, prop] of Object.entries(shape.props)) {
      if (Object.prototype.hasOwnProperty.call(record, key)) record[key] = _knownEnums(record[key], prop);
    }
  }
  return value;
}

export interface AddManuscriptVersionInput {
  id: string;
  label: string;
  kind: "sample" | "full";
  content: string;
}
export interface AddManuscriptVersionOutput {
  id: string;
  label: string;
  kind: "sample" | "full" | "__unknown__";
  wordCount: number;
  createdAt: string;
}
export function addManuscriptVersion(input: AddManuscriptVersionInput): Promise<AddManuscriptVersionOutput> {
  const { id, ...rest } = input;
  return api.post<AddManuscriptVersionOutput>(`/api/public/books/${encodeURIComponent(String(id))}/versions`, rest).then((data) => _knownEnums(data, {"props":{"kind":{"enum":["sample","full"]}}}) as AddManuscriptVersionOutput);
}

export interface ApplyPublisherInput {
  legalName: string;
  registrationNumber: string;
  country: string;
  website: string;
  businessEmail: string;
  address: string;
  contactPerson: string;
  activities: string;
}
export interface ApplyPublisherOutput {
  organizationId: string;
}
export function applyPublisher(input: ApplyPublisherInput): Promise<ApplyPublisherOutput> {
  return api.post<ApplyPublisherOutput>(`/api/public/publisher-application`, input);
}

export interface CreateBookInput {
  title: string;
  subtitle?: string;
  genre?: string;
  /**
   * @maxItems 12
   */
  secondaryGenres?: string[];
  language?: string;
  shortDescription?: string;
  synopsis?: string;
  targetAudience?: string;
  wordCount?: number;
  status?:
    | "idea"
    | "in_progress"
    | "first_draft"
    | "editing"
    | "completed"
    | "seeking_publisher"
    | "under_consideration"
    | "contracted"
    | "withdrawn";
  completionPercent?: number | null;
  visibility?: "private" | "discoverable";
  authorNotes?: string;
}
export interface CreateBookOutput {
  id: string;
  title: string;
  subtitle: string;
  genre: string;
  language: string;
  shortDescription: string;
  wordCount: number;
  status:
    | "idea"
    | "in_progress"
    | "first_draft"
    | "editing"
    | "completed"
    | "seeking_publisher"
    | "under_consideration"
    | "contracted"
    | "withdrawn"
    | "__unknown__";
  visibility: "private" | "discoverable" | "__unknown__";
  updatedAt: string;
}
export function createBook(input: CreateBookInput): Promise<CreateBookOutput> {
  return api.post<CreateBookOutput>(`/api/public/books`, input).then((data) => _knownEnums(data, {"props":{"status":{"enum":["idea","in_progress","first_draft","editing","completed","seeking_publisher","under_consideration","contracted","withdrawn"]},"visibility":{"enum":["private","discoverable"]}}}) as CreateBookOutput);
}

export interface DecideRequestInput {
  id: string;
  approve: boolean;
  versionId?: string;
  days?: number | null;
}
export interface DecideRequestOutput {
  ok: boolean;
}
export function decideRequest(input: DecideRequestInput): Promise<DecideRequestOutput> {
  const { id, ...rest } = input;
  return api.post<DecideRequestOutput>(`/api/public/requests/${encodeURIComponent(String(id))}`, rest);
}

export interface DeleteAccountOutput {
  ok: boolean;
}
export function deleteAccount(): Promise<DeleteAccountOutput> {
  return api.delete<DeleteAccountOutput>(`/api/public/account`);
}

export interface DeleteBookInput {
  id: string;
}
export interface DeleteBookOutput {
  ok: boolean;
}
export function deleteBook(input: DeleteBookInput): Promise<DeleteBookOutput> {
  const { id, ...rest } = input;
  return api.delete<DeleteBookOutput>(`/api/public/books/${encodeURIComponent(String(id))}` + "?input=" + encodeURIComponent(JSON.stringify(rest)));
}

export interface DiscoverBooksInput {
  q?: string;
  genre?: string;
  language?: string;
  savedOnly?: boolean;
  offset?: number;
}
export interface DiscoverBooksOutput {
  books: {
    id: string;
    title: string;
    subtitle: string;
    genre: string;
    language: string;
    shortDescription: string;
    wordCount: number;
    status:
      | "idea"
      | "in_progress"
      | "first_draft"
      | "editing"
      | "completed"
      | "seeking_publisher"
      | "under_consideration"
      | "contracted"
      | "withdrawn"
      | "__unknown__";
    visibility: "private" | "discoverable" | "__unknown__";
    updatedAt: string;
    saved: boolean;
  }[];
  nextOffset: number | null;
}
export function discoverBooks(input: DiscoverBooksInput = {}): Promise<DiscoverBooksOutput> {
  return api.get<DiscoverBooksOutput>(`/api/public/discover` + "?input=" + encodeURIComponent(JSON.stringify(input))).then((data) => _knownEnums(data, {"props":{"books":{"items":{"props":{"status":{"enum":["idea","in_progress","first_draft","editing","completed","seeking_publisher","under_consideration","contracted","withdrawn"]},"visibility":{"enum":["private","discoverable"]}}}}}}) as DiscoverBooksOutput);
}

export interface GetBookInput {
  id: string;
}
export interface GetBookOutput {
  id: string;
  title: string;
  subtitle: string;
  genre: string;
  language: string;
  shortDescription: string;
  wordCount: number;
  status:
    | "idea"
    | "in_progress"
    | "first_draft"
    | "editing"
    | "completed"
    | "seeking_publisher"
    | "under_consideration"
    | "contracted"
    | "withdrawn"
    | "__unknown__";
  visibility: "private" | "discoverable" | "__unknown__";
  updatedAt: string;
  secondaryGenres: string[];
  synopsis: string;
  targetAudience: string;
  completionPercent: number | null;
  authorNotes: string;
  versions: {
    id: string;
    label: string;
    kind: "sample" | "full" | "__unknown__";
    wordCount: number;
    createdAt: string;
  }[];
  readers: {
    permissionId: string;
    organization: string;
    versionId: string;
    purpose: string;
    grantedAt: string;
    expiresAt: string | null;
    active: boolean;
  }[];
  activity: {
    id: string;
    organization: string;
    versionId: string;
    at: string;
  }[];
}
export function getBook(input: GetBookInput): Promise<GetBookOutput> {
  const { id, ...rest } = input;
  return api.get<GetBookOutput>(`/api/public/books/${encodeURIComponent(String(id))}` + "?input=" + encodeURIComponent(JSON.stringify(rest))).then((data) => _knownEnums(data, {"props":{"status":{"enum":["idea","in_progress","first_draft","editing","completed","seeking_publisher","under_consideration","contracted","withdrawn"]},"visibility":{"enum":["private","discoverable"]},"versions":{"items":{"props":{"kind":{"enum":["sample","full"]}}}}}}) as GetBookOutput);
}

export interface GetListingInput {
  id: string;
}
export interface GetListingOutput {
  id: string;
  title: string;
  subtitle: string;
  genre: string;
  language: string;
  shortDescription: string;
  wordCount: number;
  status:
    | "idea"
    | "in_progress"
    | "first_draft"
    | "editing"
    | "completed"
    | "seeking_publisher"
    | "under_consideration"
    | "contracted"
    | "withdrawn"
    | "__unknown__";
  visibility: "private" | "discoverable" | "__unknown__";
  updatedAt: string;
  secondaryGenres: string[];
  synopsis: string;
  targetAudience: string;
  completionPercent: number | null;
  saved: boolean;
  author: {
    displayName: string | null;
    bio: string | null;
    country: string | null;
    languages: string[] | null;
    genres: string[] | null;
    experience: string | null;
    publishedWorks: string | null;
    website: string | null;
  };
  request: {
    id: string;
    status: "requested" | "approved" | "rejected" | "revoked" | "expired" | "__unknown__";
    versionId: string | null;
    expiresAt: string | null;
  } | null;
}
export function getListing(input: GetListingInput): Promise<GetListingOutput> {
  const { id, ...rest } = input;
  return api.get<GetListingOutput>(`/api/public/discover/${encodeURIComponent(String(id))}` + "?input=" + encodeURIComponent(JSON.stringify(rest))).then((data) => _knownEnums(data, {"props":{"status":{"enum":["idea","in_progress","first_draft","editing","completed","seeking_publisher","under_consideration","contracted","withdrawn"]},"visibility":{"enum":["private","discoverable"]},"request":{"anyOf":{"object":{"props":{"status":{"enum":["requested","approved","rejected","revoked","expired"]}}}}}}}) as GetListingOutput);
}

export interface GetMeOutput {
  id: string;
  profile: {
    displayName: string;
    bio: string;
    country: string;
    languages: string[];
    genres: string[];
    experience: string;
    publishedWorks: string;
    website: string;
    publicFields: string[];
  };
  roles: ("writer" | "publisher" | "admin" | "__unknown__")[];
  organization: {
    id: string;
    name: string;
    status: "pending" | "verified" | "rejected" | "suspended" | "revoked" | "__unknown__";
    decisionNote: string;
  } | null;
  unreadNotifications: number;
}
export function getMe(): Promise<GetMeOutput> {
  return api.get<GetMeOutput>(`/api/public/me`).then((data) => _knownEnums(data, {"props":{"roles":{"items":{"enum":["writer","publisher","admin"]}},"organization":{"anyOf":{"object":{"props":{"status":{"enum":["pending","verified","rejected","suspended","revoked"]}}}}}}}) as GetMeOutput);
}

export interface ListAuditOutput {
  events: {
    id: string;
    action: string;
    at: string;
  }[];
}
export function listAudit(): Promise<ListAuditOutput> {
  return api.get<ListAuditOutput>(`/api/public/admin/audit`);
}

export interface ListMessagesInput {
  requestId: string;
}
export interface ListMessagesOutput {
  messages: {
    id: string;
    body: string;
    mine: boolean;
    createdAt: string;
  }[];
}
export function listMessages(input: ListMessagesInput): Promise<ListMessagesOutput> {
  return api.get<ListMessagesOutput>(`/api/public/messages` + "?input=" + encodeURIComponent(JSON.stringify(input)));
}

export interface ListMyBooksOutput {
  books: {
    id: string;
    title: string;
    subtitle: string;
    genre: string;
    language: string;
    shortDescription: string;
    wordCount: number;
    status:
      | "idea"
      | "in_progress"
      | "first_draft"
      | "editing"
      | "completed"
      | "seeking_publisher"
      | "under_consideration"
      | "contracted"
      | "withdrawn"
      | "__unknown__";
    visibility: "private" | "discoverable" | "__unknown__";
    updatedAt: string;
    pendingRequests: number;
    activeReaders: number;
  }[];
}
export function listMyBooks(): Promise<ListMyBooksOutput> {
  return api.get<ListMyBooksOutput>(`/api/public/books`).then((data) => _knownEnums(data, {"props":{"books":{"items":{"props":{"status":{"enum":["idea","in_progress","first_draft","editing","completed","seeking_publisher","under_consideration","contracted","withdrawn"]},"visibility":{"enum":["private","discoverable"]}}}}}}) as ListMyBooksOutput);
}

export interface ListNotificationsOutput {
  notifications: {
    id: string;
    kind: string;
    title: string;
    body: string;
    bookId: string | null;
    requestId: string | null;
    read: boolean;
    createdAt: string;
  }[];
}
export function listNotifications(): Promise<ListNotificationsOutput> {
  return api.get<ListNotificationsOutput>(`/api/public/notifications`);
}

export interface ListRequestsOutput {
  incoming: {
    id: string;
    bookId: string;
    bookTitle: string;
    organization: string;
    material: "sample" | "full" | "__unknown__";
    interest: string;
    purpose: string;
    message: string;
    status: "requested" | "approved" | "rejected" | "revoked" | "expired" | "__unknown__";
    createdAt: string;
    permissionId: string | null;
    versionId: string | null;
    expiresAt: string | null;
  }[];
  outgoing: {
    id: string;
    bookId: string;
    bookTitle: string;
    organization: string;
    material: "sample" | "full" | "__unknown__";
    interest: string;
    purpose: string;
    message: string;
    status: "requested" | "approved" | "rejected" | "revoked" | "expired" | "__unknown__";
    createdAt: string;
    permissionId: string | null;
    versionId: string | null;
    expiresAt: string | null;
  }[];
}
export function listRequests(): Promise<ListRequestsOutput> {
  return api.get<ListRequestsOutput>(`/api/public/requests`).then((data) => _knownEnums(data, {"props":{"incoming":{"items":{"props":{"material":{"enum":["sample","full"]},"status":{"enum":["requested","approved","rejected","revoked","expired"]}}}},"outgoing":{"items":{"props":{"material":{"enum":["sample","full"]},"status":{"enum":["requested","approved","rejected","revoked","expired"]}}}}}}) as ListRequestsOutput);
}

export interface ListVerificationsOutput {
  applications: {
    organizationId: string;
    status: "pending" | "verified" | "rejected" | "suspended" | "revoked" | "__unknown__";
    legalName: string;
    registrationNumber: string;
    country: string;
    website: string;
    businessEmail: string;
    address: string;
    contactPerson: string;
    activities: string;
    decisionNote: string;
    appliedAt: string;
  }[];
}
export function listVerifications(): Promise<ListVerificationsOutput> {
  return api.get<ListVerificationsOutput>(`/api/public/admin/verifications`).then((data) => _knownEnums(data, {"props":{"applications":{"items":{"props":{"status":{"enum":["pending","verified","rejected","suspended","revoked"]}}}}}}) as ListVerificationsOutput);
}

export interface MarkNotificationsReadOutput {
  ok: boolean;
}
export function markNotificationsRead(): Promise<MarkNotificationsReadOutput> {
  return api.post<MarkNotificationsReadOutput>(`/api/public/notifications`);
}

export interface ReadManuscriptInput {
  versionId: string;
}
export interface ReadManuscriptOutput {
  title: string;
  label: string;
  kind: "sample" | "full" | "__unknown__";
  content: string;
  reader: string | null;
  accessedAt: string;
  expiresAt: string | null;
}
export function readManuscript(input: ReadManuscriptInput): Promise<ReadManuscriptOutput> {
  const { versionId, ...rest } = input;
  return api.get<ReadManuscriptOutput>(`/api/public/read/${encodeURIComponent(String(versionId))}` + "?input=" + encodeURIComponent(JSON.stringify(rest))).then((data) => _knownEnums(data, {"props":{"kind":{"enum":["sample","full"]}}}) as ReadManuscriptOutput);
}

export interface ReportUserInput {
  requestId: string;
  reason: string;
  block?: boolean;
}
export interface ReportUserOutput {
  ok: boolean;
}
export function reportUser(input: ReportUserInput): Promise<ReportUserOutput> {
  return api.post<ReportUserOutput>(`/api/public/reports`, input);
}

export interface RequestAccessInput {
  bookId: string;
  material: "sample" | "full";
  interest: string;
  purpose: string;
  message?: string;
}
export interface RequestAccessOutput {
  id: string;
}
export function requestAccess(input: RequestAccessInput): Promise<RequestAccessOutput> {
  return api.post<RequestAccessOutput>(`/api/public/requests`, input);
}

export interface ReviewVerificationInput {
  organizationId: string;
  decision: "verified" | "rejected" | "suspended" | "revoked";
  note?: string;
}
export interface ReviewVerificationOutput {
  ok: boolean;
}
export function reviewVerification(input: ReviewVerificationInput): Promise<ReviewVerificationOutput> {
  return api.post<ReviewVerificationOutput>(`/api/public/admin/verifications`, input);
}

export interface RevokePermissionInput {
  id: string;
}
export interface RevokePermissionOutput {
  ok: boolean;
}
export function revokePermission(input: RevokePermissionInput): Promise<RevokePermissionOutput> {
  const { id, ...rest } = input;
  return api.delete<RevokePermissionOutput>(`/api/public/permissions/${encodeURIComponent(String(id))}` + "?input=" + encodeURIComponent(JSON.stringify(rest)));
}

export interface SendMessageInput {
  requestId: string;
  body: string;
}
export interface SendMessageOutput {
  id: string;
}
export function sendMessage(input: SendMessageInput): Promise<SendMessageOutput> {
  return api.post<SendMessageOutput>(`/api/public/messages`, input);
}

export interface SetBookSavedInput {
  id: string;
  saved: boolean;
}
export interface SetBookSavedOutput {
  saved: boolean;
}
export function setBookSaved(input: SetBookSavedInput): Promise<SetBookSavedOutput> {
  const { id, ...rest } = input;
  return api.post<SetBookSavedOutput>(`/api/public/discover/${encodeURIComponent(String(id))}`, rest);
}

export interface UpdateBookInput {
  title?: string;
  subtitle?: string;
  genre?: string;
  /**
   * @maxItems 12
   */
  secondaryGenres?: string[];
  language?: string;
  shortDescription?: string;
  synopsis?: string;
  targetAudience?: string;
  wordCount?: number;
  status?:
    | "idea"
    | "in_progress"
    | "first_draft"
    | "editing"
    | "completed"
    | "seeking_publisher"
    | "under_consideration"
    | "contracted"
    | "withdrawn";
  completionPercent?: number | null;
  visibility?: "private" | "discoverable";
  authorNotes?: string;
  id: string;
}
export interface UpdateBookOutput {
  id: string;
  title: string;
  subtitle: string;
  genre: string;
  language: string;
  shortDescription: string;
  wordCount: number;
  status:
    | "idea"
    | "in_progress"
    | "first_draft"
    | "editing"
    | "completed"
    | "seeking_publisher"
    | "under_consideration"
    | "contracted"
    | "withdrawn"
    | "__unknown__";
  visibility: "private" | "discoverable" | "__unknown__";
  updatedAt: string;
}
export function updateBook(input: UpdateBookInput): Promise<UpdateBookOutput> {
  const { id, ...rest } = input;
  return api.patch<UpdateBookOutput>(`/api/public/books/${encodeURIComponent(String(id))}`, rest).then((data) => _knownEnums(data, {"props":{"status":{"enum":["idea","in_progress","first_draft","editing","completed","seeking_publisher","under_consideration","contracted","withdrawn"]},"visibility":{"enum":["private","discoverable"]}}}) as UpdateBookOutput);
}

export interface UpdateProfileInput {
  displayName?: string;
  bio?: string;
  country?: string;
  /**
   * @maxItems 12
   */
  languages?: string[];
  /**
   * @maxItems 12
   */
  genres?: string[];
  experience?: string;
  publishedWorks?: string;
  website?: string;
  publicFields?: (
    "display_name" | "bio" | "country" | "languages" | "genres" | "experience" | "published_works" | "website"
  )[];
}
export interface UpdateProfileOutput {
  displayName: string;
  bio: string;
  country: string;
  languages: string[];
  genres: string[];
  experience: string;
  publishedWorks: string;
  website: string;
  publicFields: string[];
}
export function updateProfile(input: UpdateProfileInput = {}): Promise<UpdateProfileOutput> {
  return api.patch<UpdateProfileOutput>(`/api/public/me`, input);
}
