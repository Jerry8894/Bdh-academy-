import { account } from './appwrite'

const ADMIN_TEAM_ID = '6b05c2b3000aa61aa686'

export async function checkAdminAccess() {
  const response = await account.listMemberships()

  return response.memberships?.some(
    (item) => item.teamId === ADMIN_TEAM_ID
  ) || false
}
