/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
export type Maybe<T> = T | null;
export type InputMaybe<T> = Maybe<T>;
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string; }
  String: { input: string; output: string; }
  Boolean: { input: boolean; output: boolean; }
  Int: { input: number; output: number; }
  Float: { input: number; output: number; }
  /**
   * The `DateTime` scalar type represents a DateTime
   * value as specified by
   * [iso8601](https://en.wikipedia.org/wiki/ISO_8601).
   */
  DateTime: { input: string; output: string; }
};

/** Connection type for collectives with pagination */
export type CollectiveConnection = {
  __typename?: 'CollectiveConnection';
  items?: Maybe<Array<Maybe<CollectiveType>>>;
  pageInfo?: Maybe<PageInfo>;
};

/** GraphQL type for contributor.collective */
export type CollectiveType = {
  __typename?: 'CollectiveType';
  code?: Maybe<Scalars['String']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  descriptionZhTw?: Maybe<Scalars['String']['output']>;
  displayName?: Maybe<Scalars['String']['output']>;
  dissolvedDate?: Maybe<Scalars['String']['output']>;
  email?: Maybe<Scalars['String']['output']>;
  externalLinkUrl?: Maybe<Scalars['String']['output']>;
  facebookUrl?: Maybe<Scalars['String']['output']>;
  foundedDate?: Maybe<Scalars['String']['output']>;
  githubUrl?: Maybe<Scalars['String']['output']>;
  id?: Maybe<Scalars['ID']['output']>;
  image1920Media?: Maybe<MediaType>;
  instagramUrl?: Maybe<Scalars['String']['output']>;
  linkedinUrl?: Maybe<Scalars['String']['output']>;
  memberCount?: Maybe<Scalars['Int']['output']>;
  members?: Maybe<Array<Maybe<ContributorType>>>;
  name?: Maybe<Scalars['String']['output']>;
  nameZhTw?: Maybe<Scalars['String']['output']>;
  phone?: Maybe<Scalars['String']['output']>;
  state?: Maybe<Scalars['String']['output']>;
  tags?: Maybe<Array<Maybe<TagType>>>;
  twitterUrl?: Maybe<Scalars['String']['output']>;
  website?: Maybe<Scalars['String']['output']>;
  workCount?: Maybe<Scalars['Int']['output']>;
  works?: Maybe<Array<Maybe<WorkType>>>;
  youtubeUrl?: Maybe<Scalars['String']['output']>;
};

/** Connection type for contributors with pagination */
export type ContributorConnection = {
  __typename?: 'ContributorConnection';
  items?: Maybe<Array<Maybe<ContributorType>>>;
  pageInfo?: Maybe<PageInfo>;
};

/** GraphQL type for contributor.role */
export type ContributorRoleType = {
  __typename?: 'ContributorRoleType';
  description?: Maybe<Scalars['String']['output']>;
  descriptionZhTw?: Maybe<Scalars['String']['output']>;
  id?: Maybe<Scalars['ID']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  nameZhTw?: Maybe<Scalars['String']['output']>;
};

/** GraphQL type for contributor.contributor */
export type ContributorType = {
  __typename?: 'ContributorType';
  bio?: Maybe<Scalars['String']['output']>;
  bioZhTw?: Maybe<Scalars['String']['output']>;
  biography?: Maybe<Scalars['String']['output']>;
  biographyZhTw?: Maybe<Scalars['String']['output']>;
  code?: Maybe<Scalars['String']['output']>;
  collectives?: Maybe<Array<Maybe<CollectiveType>>>;
  country?: Maybe<CountryType>;
  displayName?: Maybe<Scalars['String']['output']>;
  email?: Maybe<Scalars['String']['output']>;
  externalLinkUrl?: Maybe<Scalars['String']['output']>;
  facebookUrl?: Maybe<Scalars['String']['output']>;
  githubUrl?: Maybe<Scalars['String']['output']>;
  id?: Maybe<Scalars['ID']['output']>;
  image1920Media?: Maybe<MediaType>;
  instagramUrl?: Maybe<Scalars['String']['output']>;
  introduction?: Maybe<Scalars['String']['output']>;
  introductionZhTw?: Maybe<Scalars['String']['output']>;
  linkedinUrl?: Maybe<Scalars['String']['output']>;
  mobile?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  nameZhTw?: Maybe<Scalars['String']['output']>;
  phone?: Maybe<Scalars['String']['output']>;
  resume?: Maybe<Scalars['String']['output']>;
  resumeZhTw?: Maybe<Scalars['String']['output']>;
  roles?: Maybe<Array<Maybe<ContributorRoleType>>>;
  state?: Maybe<Scalars['String']['output']>;
  tags?: Maybe<Array<Maybe<TagType>>>;
  twitterUrl?: Maybe<Scalars['String']['output']>;
  website?: Maybe<Scalars['String']['output']>;
  works?: Maybe<Array<Maybe<WorkType>>>;
  youtubeUrl?: Maybe<Scalars['String']['output']>;
};

/** GraphQL type for res.country */
export type CountryType = {
  __typename?: 'CountryType';
  code?: Maybe<Scalars['String']['output']>;
  id?: Maybe<Scalars['ID']['output']>;
  name?: Maybe<Scalars['String']['output']>;
};

/** GraphQL type for labs.event.photo */
export type EventPhotoType = {
  __typename?: 'EventPhotoType';
  description?: Maybe<Scalars['String']['output']>;
  descriptionZhTw?: Maybe<Scalars['String']['output']>;
  id?: Maybe<Scalars['ID']['output']>;
  imageMedia?: Maybe<MediaType>;
  isFeatured?: Maybe<Scalars['Boolean']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  sequence?: Maybe<Scalars['Int']['output']>;
};

/** GraphQL type for labs.event */
export type EventType = {
  __typename?: 'EventType';
  allParticipantCollectives?: Maybe<Array<Maybe<CollectiveType>>>;
  allParticipants?: Maybe<Array<Maybe<ContributorType>>>;
  allWorks?: Maybe<Array<Maybe<WorkType>>>;
  code?: Maybe<Scalars['String']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  descriptionZhTw?: Maybe<Scalars['String']['output']>;
  displayName?: Maybe<Scalars['String']['output']>;
  durationHours?: Maybe<Scalars['String']['output']>;
  endDatetime?: Maybe<Scalars['DateTime']['output']>;
  eventType?: Maybe<Scalars['String']['output']>;
  eventTypes?: Maybe<Array<Maybe<EventTypeType>>>;
  eventUrl?: Maybe<Scalars['String']['output']>;
  featuredPhotoMedia?: Maybe<MediaType>;
  id?: Maybe<Scalars['ID']['output']>;
  image1920Media?: Maybe<MediaType>;
  inheritedParticipantCollectives?: Maybe<Array<Maybe<CollectiveType>>>;
  inheritedParticipants?: Maybe<Array<Maybe<ContributorType>>>;
  isPublic?: Maybe<Scalars['Boolean']['output']>;
  lab?: Maybe<LabType>;
  location?: Maybe<LocationType>;
  locationDetail?: Maybe<Scalars['String']['output']>;
  locationDetailZhTw?: Maybe<Scalars['String']['output']>;
  maxParticipants?: Maybe<Scalars['Int']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  nameZhTw?: Maybe<Scalars['String']['output']>;
  participantCollectives?: Maybe<Array<Maybe<CollectiveType>>>;
  participantCount?: Maybe<Scalars['Int']['output']>;
  participants?: Maybe<Array<Maybe<ContributorType>>>;
  photoCount?: Maybe<Scalars['Int']['output']>;
  photos?: Maybe<Array<Maybe<EventPhotoType>>>;
  press?: Maybe<Array<Maybe<PressType>>>;
  projectCount?: Maybe<Scalars['Int']['output']>;
  projectWorks?: Maybe<Array<Maybe<WorkType>>>;
  projects?: Maybe<Array<Maybe<ProjectType>>>;
  registrationRequired?: Maybe<Scalars['Boolean']['output']>;
  startDatetime?: Maybe<Scalars['DateTime']['output']>;
  state?: Maybe<Scalars['String']['output']>;
  tags?: Maybe<Array<Maybe<TagType>>>;
  workCount?: Maybe<Scalars['Int']['output']>;
  works?: Maybe<Array<Maybe<WorkType>>>;
};

/** GraphQL type for labs.event.type */
export type EventTypeType = {
  __typename?: 'EventTypeType';
  description?: Maybe<Scalars['String']['output']>;
  descriptionZhTw?: Maybe<Scalars['String']['output']>;
  id?: Maybe<Scalars['ID']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  nameZhTw?: Maybe<Scalars['String']['output']>;
};

/** GraphQL type for labs.lab */
export type LabType = {
  __typename?: 'LabType';
  active?: Maybe<Scalars['Boolean']['output']>;
  code?: Maybe<Scalars['String']['output']>;
  color?: Maybe<Scalars['Int']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  descriptionZhTw?: Maybe<Scalars['String']['output']>;
  endDate?: Maybe<Scalars['String']['output']>;
  eventCount?: Maybe<Scalars['Int']['output']>;
  events?: Maybe<Array<Maybe<EventType>>>;
  id?: Maybe<Scalars['ID']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  nameZhTw?: Maybe<Scalars['String']['output']>;
  press?: Maybe<Array<Maybe<PressType>>>;
  pressCount?: Maybe<Scalars['Int']['output']>;
  projectCount?: Maybe<Scalars['Int']['output']>;
  projects?: Maybe<Array<Maybe<ProjectType>>>;
  startDate?: Maybe<Scalars['String']['output']>;
  state?: Maybe<Scalars['String']['output']>;
};

/** GraphQL type for labs.location */
export type LocationType = {
  __typename?: 'LocationType';
  active?: Maybe<Scalars['Boolean']['output']>;
  address?: Maybe<Scalars['String']['output']>;
  addressZhTw?: Maybe<Scalars['String']['output']>;
  capacity?: Maybe<Scalars['Int']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  descriptionZhTw?: Maybe<Scalars['String']['output']>;
  eventCount?: Maybe<Scalars['Int']['output']>;
  id?: Maybe<Scalars['ID']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  nameZhTw?: Maybe<Scalars['String']['output']>;
};

/** GraphQL type for labs.media.outlet (press publisher) */
export type MediaOutletType = {
  __typename?: 'MediaOutletType';
  id?: Maybe<Scalars['ID']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  nameZhTw?: Maybe<Scalars['String']['output']>;
};

/** GraphQL type for CDN-aware media URLs. */
export type MediaType = {
  __typename?: 'MediaType';
  attachmentId?: Maybe<Scalars['ID']['output']>;
  fileSize?: Maybe<Scalars['Int']['output']>;
  mimetype?: Maybe<Scalars['String']['output']>;
  path?: Maybe<Scalars['String']['output']>;
  storageCode?: Maybe<Scalars['String']['output']>;
  url?: Maybe<Scalars['String']['output']>;
};

/** Pagination information */
export type PageInfo = {
  __typename?: 'PageInfo';
  hasNextPage?: Maybe<Scalars['Boolean']['output']>;
  hasPreviousPage?: Maybe<Scalars['Boolean']['output']>;
  totalCount?: Maybe<Scalars['Int']['output']>;
};

/** File attached to a press item, such as a cover image or a PDF. */
export type PressAttachmentType = {
  __typename?: 'PressAttachmentType';
  fileSize?: Maybe<Scalars['Int']['output']>;
  id?: Maybe<Scalars['ID']['output']>;
  mimetype?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  path?: Maybe<Scalars['String']['output']>;
  url?: Maybe<Scalars['String']['output']>;
};

/** GraphQL type for labs.press.category */
export type PressCategoryType = {
  __typename?: 'PressCategoryType';
  code?: Maybe<Scalars['String']['output']>;
  id?: Maybe<Scalars['ID']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  nameZhTw?: Maybe<Scalars['String']['output']>;
  pressCount?: Maybe<Scalars['Int']['output']>;
  sequence?: Maybe<Scalars['Int']['output']>;
};

/** GraphQL type for labs.project.press */
export type PressType = {
  __typename?: 'PressType';
  attachments?: Maybe<Array<Maybe<PressAttachmentType>>>;
  author?: Maybe<ContributorType>;
  content?: Maybe<Scalars['String']['output']>;
  contentZhTw?: Maybe<Scalars['String']['output']>;
  id?: Maybe<Scalars['ID']['output']>;
  isFeatured?: Maybe<Scalars['Boolean']['output']>;
  pressType?: Maybe<Scalars['String']['output']>;
  pressTypeInfo?: Maybe<PressCategoryType>;
  publishedDate?: Maybe<Scalars['String']['output']>;
  publisher?: Maybe<MediaOutletType>;
  state?: Maybe<Scalars['String']['output']>;
  title?: Maybe<Scalars['String']['output']>;
  titleZhTw?: Maybe<Scalars['String']['output']>;
  url?: Maybe<Scalars['String']['output']>;
};

/** GraphQL type for labs.project.photo */
export type ProjectPhotoType = {
  __typename?: 'ProjectPhotoType';
  description?: Maybe<Scalars['String']['output']>;
  descriptionZhTw?: Maybe<Scalars['String']['output']>;
  id?: Maybe<Scalars['ID']['output']>;
  imageMedia?: Maybe<MediaType>;
  isFeatured?: Maybe<Scalars['Boolean']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  sequence?: Maybe<Scalars['Int']['output']>;
};

/** GraphQL type for labs.project */
export type ProjectType = {
  __typename?: 'ProjectType';
  active?: Maybe<Scalars['Boolean']['output']>;
  allParticipants?: Maybe<Array<Maybe<ContributorType>>>;
  allParticipantsCollective?: Maybe<Array<Maybe<CollectiveType>>>;
  code?: Maybe<Scalars['String']['output']>;
  color?: Maybe<Scalars['Int']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  descriptionZhTw?: Maybe<Scalars['String']['output']>;
  durationDays?: Maybe<Scalars['Int']['output']>;
  endDate?: Maybe<Scalars['String']['output']>;
  eventCount?: Maybe<Scalars['Int']['output']>;
  events?: Maybe<Array<Maybe<EventType>>>;
  featuredPhotoMedia?: Maybe<MediaType>;
  id?: Maybe<Scalars['ID']['output']>;
  image1920Media?: Maybe<MediaType>;
  lab?: Maybe<LabType>;
  name?: Maybe<Scalars['String']['output']>;
  participantCollectiveCount?: Maybe<Scalars['Int']['output']>;
  participantCollectives?: Maybe<Array<Maybe<CollectiveType>>>;
  participantCount?: Maybe<Scalars['Int']['output']>;
  participants?: Maybe<Array<Maybe<ContributorType>>>;
  participantsCollectiveFromWorks?: Maybe<Array<Maybe<CollectiveType>>>;
  participantsFromWorks?: Maybe<Array<Maybe<ContributorType>>>;
  participationDisplay?: Maybe<Scalars['String']['output']>;
  participationType?: Maybe<Scalars['String']['output']>;
  photoCount?: Maybe<Scalars['Int']['output']>;
  photos?: Maybe<Array<Maybe<ProjectPhotoType>>>;
  press?: Maybe<Array<Maybe<PressType>>>;
  pressCount?: Maybe<Scalars['Int']['output']>;
  sequence?: Maybe<Scalars['Int']['output']>;
  startDate?: Maybe<Scalars['String']['output']>;
  state?: Maybe<Scalars['String']['output']>;
  summary?: Maybe<Scalars['String']['output']>;
  summaryZhTw?: Maybe<Scalars['String']['output']>;
  tags?: Maybe<Array<Maybe<TagType>>>;
  title?: Maybe<Scalars['String']['output']>;
  titleZhTw?: Maybe<Scalars['String']['output']>;
  workCount?: Maybe<Scalars['Int']['output']>;
  works?: Maybe<Array<Maybe<WorkType>>>;
};

/** Main GraphQL Query */
export type Query = {
  __typename?: 'Query';
  collective?: Maybe<CollectiveType>;
  collectives?: Maybe<CollectiveConnection>;
  contributor?: Maybe<ContributorType>;
  contributors?: Maybe<ContributorConnection>;
  event?: Maybe<EventType>;
  eventTypes?: Maybe<Array<Maybe<EventTypeType>>>;
  events?: Maybe<Array<Maybe<EventType>>>;
  eventsByDateRange?: Maybe<Array<Maybe<EventType>>>;
  lab?: Maybe<LabType>;
  labs?: Maybe<Array<Maybe<LabType>>>;
  locations?: Maybe<Array<Maybe<LocationType>>>;
  project?: Maybe<ProjectType>;
  projects?: Maybe<Array<Maybe<ProjectType>>>;
  projectsWithParticipants?: Maybe<Array<Maybe<ProjectType>>>;
  roles?: Maybe<Array<Maybe<ContributorRoleType>>>;
  tags?: Maybe<Array<Maybe<TagType>>>;
  work?: Maybe<WorkType>;
  workTypes?: Maybe<Array<Maybe<WorkTypeMetadata>>>;
  works?: Maybe<WorkConnection>;
};


/** Main GraphQL Query */
export type QueryCollectiveArgs = {
  id: Scalars['ID']['input'];
};


/** Main GraphQL Query */
export type QueryCollectivesArgs = {
  limit?: InputMaybe<Scalars['Int']['input']>;
  offset?: InputMaybe<Scalars['Int']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
};


/** Main GraphQL Query */
export type QueryContributorArgs = {
  id: Scalars['ID']['input'];
};


/** Main GraphQL Query */
export type QueryContributorsArgs = {
  limit?: InputMaybe<Scalars['Int']['input']>;
  offset?: InputMaybe<Scalars['Int']['input']>;
  roleId?: InputMaybe<Scalars['ID']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  tagId?: InputMaybe<Scalars['ID']['input']>;
};


/** Main GraphQL Query */
export type QueryEventArgs = {
  id: Scalars['ID']['input'];
};


/** Main GraphQL Query */
export type QueryEventsArgs = {
  isPublic?: InputMaybe<Scalars['Boolean']['input']>;
  labId?: InputMaybe<Scalars['ID']['input']>;
  limit?: InputMaybe<Scalars['Int']['input']>;
  offset?: InputMaybe<Scalars['Int']['input']>;
  projectId?: InputMaybe<Scalars['ID']['input']>;
};


/** Main GraphQL Query */
export type QueryEventsByDateRangeArgs = {
  endDate?: InputMaybe<Scalars['String']['input']>;
  limit?: InputMaybe<Scalars['Int']['input']>;
  offset?: InputMaybe<Scalars['Int']['input']>;
  startDate?: InputMaybe<Scalars['String']['input']>;
};


/** Main GraphQL Query */
export type QueryLabArgs = {
  id: Scalars['ID']['input'];
};


/** Main GraphQL Query */
export type QueryLabsArgs = {
  active?: InputMaybe<Scalars['Boolean']['input']>;
  limit?: InputMaybe<Scalars['Int']['input']>;
  offset?: InputMaybe<Scalars['Int']['input']>;
  state?: InputMaybe<Scalars['String']['input']>;
};


/** Main GraphQL Query */
export type QueryProjectArgs = {
  id: Scalars['ID']['input'];
};


/** Main GraphQL Query */
export type QueryProjectsArgs = {
  active?: InputMaybe<Scalars['Boolean']['input']>;
  labId?: InputMaybe<Scalars['ID']['input']>;
  limit?: InputMaybe<Scalars['Int']['input']>;
  offset?: InputMaybe<Scalars['Int']['input']>;
  participationType?: InputMaybe<Scalars['String']['input']>;
  state?: InputMaybe<Scalars['String']['input']>;
};


/** Main GraphQL Query */
export type QueryProjectsWithParticipantsArgs = {
  collectiveId?: InputMaybe<Scalars['ID']['input']>;
  contributorId?: InputMaybe<Scalars['ID']['input']>;
  limit?: InputMaybe<Scalars['Int']['input']>;
  offset?: InputMaybe<Scalars['Int']['input']>;
};


/** Main GraphQL Query */
export type QueryTagsArgs = {
  limit?: InputMaybe<Scalars['Int']['input']>;
  offset?: InputMaybe<Scalars['Int']['input']>;
};


/** Main GraphQL Query */
export type QueryWorkArgs = {
  id: Scalars['ID']['input'];
};


/** Main GraphQL Query */
export type QueryWorksArgs = {
  contributorId?: InputMaybe<Scalars['ID']['input']>;
  limit?: InputMaybe<Scalars['Int']['input']>;
  offset?: InputMaybe<Scalars['Int']['input']>;
  typeId?: InputMaybe<Scalars['ID']['input']>;
  year?: InputMaybe<Scalars['Int']['input']>;
};

/** GraphQL type for labs.tag */
export type TagType = {
  __typename?: 'TagType';
  color?: Maybe<Scalars['Int']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  descriptionZhTw?: Maybe<Scalars['String']['output']>;
  id?: Maybe<Scalars['ID']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  nameZhTw?: Maybe<Scalars['String']['output']>;
};

/** Connection type for works with pagination */
export type WorkConnection = {
  __typename?: 'WorkConnection';
  items?: Maybe<Array<Maybe<WorkType>>>;
  pageInfo?: Maybe<PageInfo>;
};

/** GraphQL type for works.work.file */
export type WorkFileType = {
  __typename?: 'WorkFileType';
  description?: Maybe<Scalars['String']['output']>;
  fileMedia?: Maybe<MediaType>;
  id?: Maybe<Scalars['ID']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  sequence?: Maybe<Scalars['Int']['output']>;
};

/** GraphQL type for works.work.photo */
export type WorkPhotoType = {
  __typename?: 'WorkPhotoType';
  description?: Maybe<Scalars['String']['output']>;
  descriptionZhTw?: Maybe<Scalars['String']['output']>;
  id?: Maybe<Scalars['ID']['output']>;
  imageMedia?: Maybe<MediaType>;
  isFeatured?: Maybe<Scalars['Boolean']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  sequence?: Maybe<Scalars['Int']['output']>;
};

/** GraphQL type for works.work */
export type WorkType = {
  __typename?: 'WorkType';
  additionalInfo?: Maybe<Scalars['String']['output']>;
  additionalInfoZhTw?: Maybe<Scalars['String']['output']>;
  authorshipType?: Maybe<Scalars['String']['output']>;
  code?: Maybe<Scalars['String']['output']>;
  collectives?: Maybe<Array<Maybe<CollectiveType>>>;
  contributors?: Maybe<Array<Maybe<ContributorType>>>;
  description?: Maybe<Scalars['String']['output']>;
  descriptionZhTw?: Maybe<Scalars['String']['output']>;
  dimension?: Maybe<Scalars['String']['output']>;
  dimensionZhTw?: Maybe<Scalars['String']['output']>;
  featuredPhotoMedia?: Maybe<MediaType>;
  files?: Maybe<Array<Maybe<WorkFileType>>>;
  id?: Maybe<Scalars['ID']['output']>;
  image1920Media?: Maybe<MediaType>;
  locationText?: Maybe<Scalars['String']['output']>;
  locationTextZhTw?: Maybe<Scalars['String']['output']>;
  material?: Maybe<Scalars['String']['output']>;
  materialZhTw?: Maybe<Scalars['String']['output']>;
  note?: Maybe<Scalars['String']['output']>;
  noteZhTw?: Maybe<Scalars['String']['output']>;
  photos?: Maybe<Array<Maybe<WorkPhotoType>>>;
  proposal?: Maybe<Scalars['String']['output']>;
  proposalZhTw?: Maybe<Scalars['String']['output']>;
  state?: Maybe<Scalars['String']['output']>;
  tags?: Maybe<Array<Maybe<TagType>>>;
  title?: Maybe<Scalars['String']['output']>;
  titleZhTw?: Maybe<Scalars['String']['output']>;
  workType?: Maybe<WorkTypeMetadata>;
  workTypes?: Maybe<Array<Maybe<WorkTypeMetadata>>>;
  year?: Maybe<Scalars['String']['output']>;
};

/** GraphQL type for works.work.type */
export type WorkTypeMetadata = {
  __typename?: 'WorkTypeMetadata';
  description?: Maybe<Scalars['String']['output']>;
  descriptionZhTw?: Maybe<Scalars['String']['output']>;
  id?: Maybe<Scalars['ID']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  nameZhTw?: Maybe<Scalars['String']['output']>;
};

export type AboutLabsQueryVariables = Exact<{ [key: string]: never; }>;


export type AboutLabsQuery = { labs: Array<{ id: string | null, code: string | null } | null> | null };

export type AboutProjectsQueryVariables = Exact<{
  labId: string | number;
}>;


export type AboutProjectsQuery = { projects: Array<{ id: string | null, title: string | null, titleZhTw: string | null, description: string | null, descriptionZhTw: string | null, sequence: number | null, photos: Array<{ id: string | null, description: string | null, descriptionZhTw: string | null, sequence: number | null, imageMedia: { url: string | null } | null } | null> | null } | null> | null };

export type LabObserverPressQueryVariables = Exact<{
  labId: string | number;
}>;


export type LabObserverPressQuery = { projects: Array<{ id: string | null, title: string | null, titleZhTw: string | null, sequence: number | null, participationDisplay: string | null, tags: Array<{ id: string | null, name: string | null, nameZhTw: string | null } | null> | null, participants: Array<{ id: string | null, displayName: string | null, nameZhTw: string | null } | null> | null, participantCollectives: Array<{ id: string | null, displayName: string | null, nameZhTw: string | null } | null> | null, allParticipants: Array<{ id: string | null, displayName: string | null, nameZhTw: string | null, state: string | null, introduction: string | null, introductionZhTw: string | null, biography: string | null, biographyZhTw: string | null, image1920Media: { url: string | null } | null, roles: Array<{ id: string | null, name: string | null, nameZhTw: string | null } | null> | null } | null> | null, allParticipantsCollective: Array<{ id: string | null, displayName: string | null, nameZhTw: string | null, description: string | null, descriptionZhTw: string | null, image1920Media: { url: string | null } | null } | null> | null, press: Array<{ id: string | null, title: string | null, titleZhTw: string | null, url: string | null, state: string | null, pressTypeInfo: { name: string | null, nameZhTw: string | null } | null, author: { id: string | null, displayName: string | null, nameZhTw: string | null, state: string | null } | null } | null> | null } | null> | null };

export type LabEventsQueryVariables = Exact<{
  labId: string | number;
}>;


export type LabEventsQuery = { events: Array<{ id: string | null, name: string | null, nameZhTw: string | null, displayName: string | null, description: string | null, descriptionZhTw: string | null, eventType: string | null, state: string | null, isPublic: boolean | null, startDatetime: string | null, endDatetime: string | null, eventUrl: string | null, location: { name: string | null, nameZhTw: string | null } | null, eventTypes: Array<{ name: string | null, nameZhTw: string | null } | null> | null, image1920Media: { url: string | null } | null, featuredPhotoMedia: { url: string | null } | null, photos: Array<{ id: string | null, description: string | null, isFeatured: boolean | null, sequence: number | null, imageMedia: { url: string | null } | null } | null> | null, projects: Array<{ id: string | null, participationDisplay: string | null, participants: Array<{ id: string | null, displayName: string | null, nameZhTw: string | null } | null> | null, participantCollectives: Array<{ id: string | null, displayName: string | null, nameZhTw: string | null } | null> | null } | null> | null, participants: Array<{ id: string | null, displayName: string | null, name: string | null, nameZhTw: string | null } | null> | null } | null> | null };

export type CreatorsLabsQueryVariables = Exact<{ [key: string]: never; }>;


export type CreatorsLabsQuery = { labs: Array<{ id: string | null, name: string | null, state: string | null, active: boolean | null, projects: Array<{ id: string | null, active: boolean | null } | null> | null } | null> | null };

export type LabPressQueryVariables = Exact<{
  id: string | number;
}>;


export type LabPressQuery = { lab: { id: string | null, press: Array<{ id: string | null, title: string | null, titleZhTw: string | null, url: string | null, state: string | null } | null> | null } | null };

export type LabProjectsQueryVariables = Exact<{
  labId: string | number;
}>;


export type LabProjectsQuery = { projects: Array<{ id: string | null, title: string | null, titleZhTw: string | null, sequence: number | null, participationDisplay: string | null, tags: Array<{ name: string | null, nameZhTw: string | null } | null> | null, image1920Media: { url: string | null } | null, featuredPhotoMedia: { url: string | null } | null, photos: Array<{ description: string | null, sequence: number | null, imageMedia: { url: string | null } | null } | null> | null, participants: Array<{ id: string | null, displayName: string | null, nameZhTw: string | null } | null> | null, participantCollectives: Array<{ id: string | null, displayName: string | null, nameZhTw: string | null } | null> | null } | null> | null };

export type ProjectDetailQueryVariables = Exact<{
  id: string | number;
}>;


export type ProjectDetailQuery = { project: { id: string | null, title: string | null, titleZhTw: string | null, description: string | null, descriptionZhTw: string | null, startDate: string | null, endDate: string | null, state: string | null, active: boolean | null, participationDisplay: string | null, image1920Media: { url: string | null } | null, featuredPhotoMedia: { url: string | null } | null, lab: { id: string | null, name: string | null } | null, tags: Array<{ id: string | null, name: string | null, nameZhTw: string | null } | null> | null, participants: Array<{ id: string | null, displayName: string | null, nameZhTw: string | null, introduction: string | null, introductionZhTw: string | null, biography: string | null, biographyZhTw: string | null, image1920Media: { url: string | null } | null } | null> | null, participantCollectives: Array<{ id: string | null, displayName: string | null, nameZhTw: string | null, description: string | null, descriptionZhTw: string | null, image1920Media: { url: string | null } | null } | null> | null, photos: Array<{ id: string | null, description: string | null, sequence: number | null, imageMedia: { url: string | null } | null } | null> | null, events: Array<{ id: string | null, name: string | null, nameZhTw: string | null, displayName: string | null, description: string | null, descriptionZhTw: string | null, startDatetime: string | null, endDatetime: string | null, eventUrl: string | null, state: string | null, isPublic: boolean | null, eventType: string | null, location: { name: string | null, nameZhTw: string | null } | null, eventTypes: Array<{ name: string | null, nameZhTw: string | null } | null> | null, image1920Media: { url: string | null } | null, featuredPhotoMedia: { url: string | null } | null } | null> | null, press: Array<{ id: string | null, title: string | null, titleZhTw: string | null, url: string | null, publishedDate: string | null, content: string | null, contentZhTw: string | null, state: string | null, pressTypeInfo: { name: string | null, nameZhTw: string | null } | null, author: { id: string | null, displayName: string | null, nameZhTw: string | null, introduction: string | null, introductionZhTw: string | null, biography: string | null, biographyZhTw: string | null, image1920Media: { url: string | null } | null } | null, publisher: { name: string | null, nameZhTw: string | null } | null } | null> | null } | null };

export type PublicationsLabsQueryVariables = Exact<{ [key: string]: never; }>;


export type PublicationsLabsQuery = { labs: Array<{ id: string | null, code: string | null } | null> | null };

export type PublicationsProjectsQueryVariables = Exact<{
  labId: string | number;
}>;


export type PublicationsProjectsQuery = { projects: Array<{ id: string | null, title: string | null, press: Array<{ id: string | null, title: string | null, titleZhTw: string | null, content: string | null, contentZhTw: string | null, state: string | null, attachments: Array<{ id: string | null, name: string | null, mimetype: string | null, url: string | null } | null> | null } | null> | null } | null> | null };
