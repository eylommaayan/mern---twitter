import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { apiFetch } from "../utils/api";

const useLogout = () => {
	const queryClient = useQueryClient();

	const { mutate: logout } = useMutation({
		mutationFn: async () => {
			const { res, data } = await apiFetch("/api/auth/logout", { method: "POST" });
			if (!res.ok) throw new Error(data.error);
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["authUser"] });
		},
		onError: () => {
			toast.error("ההתנתקות נכשלה");
		},
	});

	return logout;
};
export default useLogout;
