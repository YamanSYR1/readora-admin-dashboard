/*توزيع اللستات لتصير قوائم مرتبة*/
export async function getAllPages(listFn, { perPage = 100, ...params } = {}) {
  const first = await listFn({ ...params, page: 1, perPage });
  const pageSize = first.perPage || perPage;
  const remaining = await Promise.all(
    Array.from({ length: Math.max(0, first.lastPage - 1) }, (_, index) =>
      listFn({ ...params, page: index + 2, perPage: pageSize }),
    ),
  );
  return [...first.items, ...remaining.flatMap((page) => page.items)];
}