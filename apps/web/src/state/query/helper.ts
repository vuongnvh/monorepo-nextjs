import { queryClient } from '.'

// revalidate queries helper
export const invalidateQuery = async (queryKeys: Array<string | string[]>) => {
  await queryClient.invalidateQueries({ queryKey: queryKeys })
}
