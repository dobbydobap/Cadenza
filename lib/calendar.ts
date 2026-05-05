import { google, type calendar_v3 } from "googleapis";

export interface CalendarEventLite {
  id: string;
  summary: string;
  start: string; // ISO
  end: string; // ISO
  externalAttendees: { email: string; name?: string }[];
  organizerEmail: string | null;
  description: string | null;
  hangoutLink: string | null;
}

/**
 * List the next 24h of events for the signed-in user (using their access token).
 * External attendees = anyone whose email domain != user's primary domain.
 */
export async function listUpcomingEvents(
  accessToken: string,
  userEmail: string,
  hoursAhead = 24,
): Promise<CalendarEventLite[]> {
  const auth = new google.auth.OAuth2();
  auth.setCredentials({ access_token: accessToken });
  const cal = google.calendar({ version: "v3", auth });

  const now = new Date();
  const future = new Date(now.getTime() + hoursAhead * 60 * 60 * 1000);

  const userDomain = userEmail.split("@")[1]?.toLowerCase() ?? "";

  const res = await cal.events.list({
    calendarId: "primary",
    timeMin: now.toISOString(),
    timeMax: future.toISOString(),
    singleEvents: true,
    orderBy: "startTime",
    maxResults: 50,
  });

  const events = res.data.items ?? [];
  return events
    .filter((e) => e.start?.dateTime && e.id)
    .map((e) => toLite(e, userDomain))
    .filter((e) => e.externalAttendees.length > 0);
}

function toLite(
  e: calendar_v3.Schema$Event,
  userDomain: string,
): CalendarEventLite {
  const attendees = e.attendees ?? [];
  const external = attendees
    .filter((a) => {
      if (!a.email) return false;
      if (a.self) return false;
      if (a.resource) return false;
      const domain = a.email.split("@")[1]?.toLowerCase();
      return domain && domain !== userDomain;
    })
    .map((a) => ({
      email: a.email as string,
      name: a.displayName ?? undefined,
    }));

  return {
    id: e.id as string,
    summary: e.summary ?? "(no title)",
    start: e.start?.dateTime ?? e.start?.date ?? new Date().toISOString(),
    end: e.end?.dateTime ?? e.end?.date ?? new Date().toISOString(),
    externalAttendees: external,
    organizerEmail: e.organizer?.email ?? null,
    description: e.description ?? null,
    hangoutLink: e.hangoutLink ?? null,
  };
}
