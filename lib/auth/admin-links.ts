/**
 * Logins that see the admin links in the menu. Only a shortcut: the admin pages themselves are guarded by the API,
 * which answers them to its own admins and nobody else.
 */
const MENU_ADMIN_LOGINS: readonly string[] = ['maslianok'];

/** Whether the menu shows the admin links to this login (GitHub logins match in any case). */
export const showsAdminLinks = (login: string | null | undefined) =>
  !!login && MENU_ADMIN_LOGINS.some((admin) => admin.toLowerCase() === login.toLowerCase());
