import { check, find, insert, page, removeRows, save, text } from "../db.js";
import { currentUser } from "../auth.js";

const now = () =>
  new Date().toLocaleString("sv-SE", { timeZone: "Asia/Shanghai" });

export function getList(db, input) {
  return page(db.notices, input, ["title"]);
}

export function getDetail(db, { id }) {
  return find(db.notices, id);
}

function fields(db, { title, content = "", type = "notice", receiverIds }) {
  title = text(title);
  check(
    title &&
      typeof content === "string" &&
      ["notice", "todo", "warning"].includes(type),
    "通知标题、内容或类型无效",
  );
  const userIds = new Set(db.users.map((user) => user.id));
  check(
    Array.isArray(receiverIds) &&
      receiverIds.length &&
      receiverIds.every((id) => userIds.has(id)),
    "请选择有效的接收人",
  );
  return { title, content, type, receiverIds };
}

export function create(db, input) {
  insert(db.notices, { ...fields(db, input), createTime: now() });
  save(db);
}

export function update(db, input) {
  const notice = find(db.notices, input.id);
  Object.assign(notice, fields(db, { ...notice, ...input }));
  db.noticeReads = db.noticeReads.filter(
    (row) =>
      row.noticeId !== notice.id || notice.receiverIds.includes(row.userId),
  );
  save(db);
}

export function remove(db, { idList }) {
  db.notices = removeRows(db.notices, idList);
  db.noticeReads = db.noticeReads.filter(
    (row) => !idList.includes(row.noticeId),
  );
  save(db);
}

function inbox(db, userId) {
  const read = new Set(
    db.noticeReads
      .filter((row) => row.userId === userId)
      .map((row) => row.noticeId),
  );
  return db.notices
    .filter((row) => row.receiverIds.includes(userId))
    .map(({ receiverIds, ...notice }) => ({
      ...notice,
      isRead: read.has(notice.id),
    }));
}

export function getMyList(db, { limit = 10 }, token) {
  const items = inbox(db, currentUser(db, token).id);
  return items
    .sort((a, b) => b.createTime.localeCompare(a.createTime) || b.id - a.id)
    .slice(0, Number(limit));
}

export function getUnreadCount(db, input, token) {
  const items = inbox(db, currentUser(db, token).id);
  return { count: items.filter((item) => !item.isRead).length };
}

function mark(db, userId, items) {
  const unread = items.filter((item) => !item.isRead);
  if (!unread.length) return;
  const readTime = now();
  insert(
    db.noticeReads,
    unread.map(({ id }) => ({ noticeId: id, userId, readTime })),
  );
  save(db);
}

export function markRead(db, { id }, token) {
  const { id: userId } = currentUser(db, token);
  mark(db, userId, [find(inbox(db, userId), id)]);
}

export function markAllRead(db, input, token) {
  const { id } = currentUser(db, token);
  mark(db, id, inbox(db, id));
}
