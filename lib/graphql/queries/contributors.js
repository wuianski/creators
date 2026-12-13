import { cmsCache } from "@/lib/graphql/cache";
import { graphqlRequest } from "@/lib/graphql/client";
import {
  bilingual,
  isObserverGroupProject,
  person,
  teamCollective,
  teamMember,
  teamNames,
} from "@/lib/normalize";

const ARTICLE_TYPE = "文章/專題";

const LAB_OBSERVERS_QUERY = /* GraphQL */ `
  query LabObserverPress($labId: ID!) {
    projects(labId: $labId, active: true) {
      id
      title
      titleZhTw
      sequence
      participationDisplay
      tags {
        id
        name
        nameZhTw
      }
      participants {
        id
        displayName
        nameZhTw
      }
      participantCollectives {
        id
        displayName
        nameZhTw
      }
      allParticipants {
        id
        displayName
        nameZhTw
        state
        introduction
        introductionZhTw
        biography
        biographyZhTw
        image1920Media {
          url
        }
        roles {
          id
          name
          nameZhTw
        }
      }
      allParticipantsCollective {
        id
        displayName
        nameZhTw
        description
        descriptionZhTw
        image1920Media {
          url
        }
      }
      press {
        id
        title
        titleZhTw
        url
        state
        pressTypeInfo {
          name
          nameZhTw
        }
        author {
          id
          displayName
          nameZhTw
          state
        }
      }
    }
  }
`;

function isArticlePress(item) {
  return item?.pressTypeInfo?.nameZhTw === ARTICLE_TYPE && item.state === "published";
}

function isActivePerson(item) {
  return item?.id && item.state !== "inactive" && item.state !== "draft";
}

function withRosterRole(observer, index) {
  return {
    ...observer,
    role: index === 0 ? bilingual("召集人", "CONVENER") : bilingual("觀察員", "OBSERVER"),
  };
}

/**
 * Observers for a CREATORS year: allParticipants of the lab project tagged 年度觀察團.
 * Observation reports still come from other projects' published 文章/專題 press.
 */
export async function getObservers(labId) {
  "use cache";
  cmsCache(`lab-${labId}`, "observers");

  /** @type {import("@/lib/graphql/__generated__/types").LabObserverPressQuery} */
  const data = await graphqlRequest(LAB_OBSERVERS_QUERY, { labId });
  const projects = (data.projects ?? []).filter(Boolean);
  const group = projects.find(isObserverGroupProject);
  if (!group) return [];

  const observers = [
    ...(group.allParticipants ?? []).filter(isActivePerson).map((contributor) => ({
      ...teamMember(contributor),
      assignments: [],
    })),
    ...(group.allParticipantsCollective ?? []).filter((c) => c?.id).map((collective) => ({
      ...teamCollective(collective),
      assignments: [],
    })),
  ].map(withRosterRole);
  const byId = new Map(observers.map((observer) => [observer.id, observer]));

  for (const project of projects) {
    if (project.id === group.id) continue;
    const members = [...(project.participants ?? []), ...(project.participantCollectives ?? [])]
      .filter(Boolean)
      .map(person);
    const team = teamNames(members, project.participationDisplay);
    const projectTitle = bilingual(project.titleZhTw, project.title);

    for (const item of (project.press ?? []).filter(isArticlePress)) {
      if (!item.url) continue;
      const observer = byId.get(item.author?.id);
      if (!observer) continue;
      observer.assignments.push({
        id: item.id,
        projectId: project.id,
        url: item.url,
        team,
        title: projectTitle,
        report: bilingual(item.titleZhTw, item.title),
      });
    }
  }

  return observers;
}
