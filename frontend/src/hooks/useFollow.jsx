import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { apiFetch } from "../utils/api";

const useFollow = () => {
	const queryClient = useQueryClient();

	const { mutate: follow, isPending, variables } = useMutation({
		mutationFn: async (userId) => {
			try {
				const { res, data } = await apiFetch(`/api/users/follow/${userId}`, {
					method: "POST",
				});
				if (!res.ok) {
					throw new Error(data.error || "משהו השתבש, נסו שוב");
				}
				return;
			} catch (error) {
				throw new Error(error.message);
			}
		},
		// Suggestions are not refetched: the server drops followed users from them, and the
		// user should stay in the list as "following". Returning the promise keeps the
		// mutation pending until authUser.following is up to date.
		onSuccess: () => queryClient.invalidateQueries({ queryKey: ["authUser"] }),
		onError: (error) => {
			toast.error(error.message);
		},
	});

	return { follow, isPending, pendingUserId: isPending ? variables : null };
};

export default useFollow;
