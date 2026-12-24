import { readFileSync } from "node:fs";
import assert from "node:assert/strict";

const migrationPath = new URL("../supabase/migrations/202612240001_owner_player_transfer.sql", import.meta.url);
const sql = readFileSync(migrationPath, "utf8");

function functionBody(name) {
  const start = sql.indexOf(`create or replace function public.${name}(`);
  assert.notEqual(start, -1, `missing function: ${name}`);
  const end = sql.indexOf("$function$;", start);
  assert.notEqual(end, -1, `unterminated function: ${name}`);
  return sql.slice(start, end);
}

const functions = [
  "owner_search_transfer_player",
  "owner_list_transfer_destinations",
  "owner_create_player_transfer_request",
  "get_my_player_transfer_requests",
  "respond_to_player_transfer_request",
  "owner_list_player_transfer_requests",
  "owner_execute_player_transfer",
];

for (const name of functions) {
  const body = functionBody(name);
  assert.match(body, /security definer/i, `${name} must be SECURITY DEFINER`);
  assert.match(body, /set search_path = ''/i, `${name} must use an empty search_path`);
}

for (const name of [
  "owner_search_transfer_player",
  "owner_list_transfer_destinations",
  "owner_create_player_transfer_request",
  "owner_list_player_transfer_requests",
  "owner_execute_player_transfer",
]) {
  assert.match(functionBody(name), /private\.is_platform_owner\(\)/, `${name} must verify platform owner`);
}

const tableStart = sql.indexOf("create table if not exists private.player_transfer_requests");
const tableEnd = sql.indexOf(");", tableStart);
assert.notEqual(tableStart, -1, "private transfer request table must exist");
assert.match(sql.slice(tableStart, tableEnd), /interval '7 days'/i, "requests must expire after seven days");
assert.match(sql, /alter table private\.player_transfer_requests enable row level security/i);
assert.match(sql, /revoke all on private\.player_transfer_requests from public, anon, authenticated/i);

const request = functionBody("owner_create_player_transfer_request");
assert.match(request, /v_status is distinct from 'approved'/i);
assert.match(request, /v_verified_at is null/i);
assert.match(request, /v_dob > current_date/i);
assert.match(request, /for update/i);
assert.match(request, /player_transfer_requests_cancelled/i);

const consent = functionBody("respond_to_player_transfer_request");
assert.match(consent, /p_approve is null/i);
assert.match(consent, /not_authorized_to_consent/i);
assert.match(consent, /guardian_links_effective/i);
assert.match(consent, /expires_at <= now\(\)/i);

const mine = functionBody("get_my_player_transfer_requests");
assert.match(mine, /guardian_links_effective/i);
assert.match(mine, /then 'expired' else r\.status end as status/i);
assert.match(mine, /r\.status = 'pending_consent' and r\.expires_at > now\(\)/i);

const execute = functionBody("owner_execute_player_transfer");
assert.match(execute, /v_registration_status is distinct from 'approved'/i);
assert.match(execute, /guardian_consent_no_longer_valid/i);
assert.match(execute, /v_org_id is distinct from v_request\.destination_organization_id/i);
assert.match(execute, /player_consent_no_longer_valid/i);
assert.match(execute, /for update/i);
assert.match(execute, /update public\.team_memberships/i);
assert.match(execute, /left_on=greatest\(current_date, tm\.joined_on\)/i);
assert.match(execute, /set status='active',[\s\S]*?branch_id=null/i);
assert.match(execute, /set status='ended', ended_at=now\(\)/i);
assert.match(execute, /'player_affiliation_transferred'/i);
assert.match(execute, /source,created_by,player_id/i);

assert.doesNotMatch(sql, /insert\s+into\s+auth\.users/i, "transfer must not create a new auth account");
assert.match(sql, /revoke all on function public\.owner_execute_player_transfer\(uuid\) from public, anon, authenticated/i);
assert.match(sql, /grant execute on function public\.owner_execute_player_transfer\(uuid\) to authenticated/i);


const appPath = new URL("../main.jsx", import.meta.url);
const app = readFileSync(appPath, "utf8");
const featuredClubNames = [
  "الاتحاد السكندري",
  "سموحة السكندري",
  "سبورتنج السكندري",
  "الأوليمبي السكندري",
  "حرس الحدود السكندري",
  "الأهلي القاهري",
  "الزمالك القاهري",
  "زد القاهري",
  "إنبي القاهري",
];
for (const clubName of featuredClubNames) {
  assert.ok(app.includes(`name: "${clubName}"`), `missing featured club link: ${clubName}`);
}
assert.match(app, /function FeaturedClubOfficialLinks\(\)/, "player official-club links component must exist");
assert.match(app, /profile\.account_type==="player"&&<FeaturedClubOfficialLinks\/>/, "official-club links must appear on player profile");
assert.match(app, /<FeaturedClubOfficialLinks\/>/, "official-club links must be reusable in player profile views");


assert.match(app, /id: "historic_goals", label: "أجمل أهداف كرة القدم عبر التاريخ"/, "historic goals navigation item must exist");
assert.match(app, /function HistoricGoalsCenter\(\)/, "historic goals center must exist");
assert.match(app, /active === "historic_goals" \? <HistoricGoalsCenter \/>/, "historic goals route must render");
for (const handle of ["@premierleague", "@LaLiga", "@seriea", "@bundesliga", "@Ligue1", "@UEFA", "@FIFA"]) {
  assert.ok(app.includes(handle), `missing free official goals source: ${handle}`);
}
assert.match(app, /لا تستخدم اشتراكات أو خدمات مدفوعة/, "historic goals section must explicitly exclude paid services");
assert.match(app, /youtube\.com\/results\?search_query=/, "historic goals search must use free YouTube search links");

console.log(`LIORVEN transfer, player club-link, and historic-goals static checks passed (${functions.length} RPCs; SQL runtime tests still required).`);
