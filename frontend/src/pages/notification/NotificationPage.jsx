import { Link } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";

import LoadingSpinner from "../../components/common/LoadingSpinner";

import { IoSettingsOutline } from "react-icons/io5";
import { FaUser } from "react-icons/fa";
import { FaHeart } from "react-icons/fa6";
import { getAvatar } from "../../utils/avatar";
import { apiFetch } from "../../utils/api";

const NotificationPage = () => {
	const queryClient = useQueryClient();
	const { data: notifications, isLoading } = useQuery({
		queryKey: ["notifications"],
		queryFn: async () => {
			try {
				const { res, data } = await apiFetch("/api/notifications");
				if (!res.ok) throw new Error(data.error || "משהו השתבש, נסו שוב");
				return data;
			} catch (error) {
				throw new Error(error.message);
			}
		},
	});

	const { mutate: deleteNotifications } = useMutation({
		mutationFn: async () => {
			try {
				const { res, data } = await apiFetch("/api/notifications", {
					method: "DELETE",
				});

				if (!res.ok) throw new Error(data.error || "משהו השתבש, נסו שוב");
				return data;
			} catch (error) {
				throw new Error(error.message);
			}
		},
		onSuccess: () => {
			toast.success("ההתראות נמחקו בהצלחה");
			queryClient.invalidateQueries({ queryKey: ["notifications"] });
		},
		onError: (error) => {
			toast.error(error.message);
		},
	});

	return (
		<>
			<div className='flex-[4_4_0] border-e border-base-300 min-h-screen'>
				<div className='flex justify-between items-center p-4 border-b border-base-300'>
					<p className='font-bold'>התראות</p>
					<div className='dropdown dropdown-end'>
						<div tabIndex={0} role='button' className='m-1'>
							<IoSettingsOutline className='w-4' />
						</div>
						<ul
							tabIndex={0}
							className='dropdown-content z-[1] menu p-2 shadow bg-base-100 rounded-box w-52'
						>
							<li>
								<a onClick={deleteNotifications}>מחיקת כל ההתראות</a>
							</li>
						</ul>
					</div>
				</div>
				{isLoading && (
					<div className='flex justify-center h-full items-center'>
						<LoadingSpinner size='lg' />
					</div>
				)}
				{notifications?.length === 0 && <div className='text-center p-4 font-bold'>אין התראות 🤔</div>}
				{notifications?.map((notification) => (
					<div className='border-b border-base-300' key={notification._id}>
						<div className='flex gap-2 p-4'>
							{notification.type === "follow" && <FaUser className='w-7 h-7 text-accent' />}
							{notification.type === "like" && <FaHeart className='w-7 h-7 text-red-500' />}
							<Link to={`/profile/${notification.from.username}`}>
								<div className='avatar'>
									<div className='w-8 rounded-full'>
										<img src={getAvatar(notification.from)} />
									</div>
								</div>
								<div className='flex gap-1'>
									<bdi className='font-bold'>@{notification.from.username}</bdi>{" "}
									{notification.type === "follow" ? "התחיל/ה לעקוב אחריך" : "אהב/ה את הפוסט שלך"}
								</div>
							</Link>
						</div>
					</div>
				))}
			</div>
		</>
	);
};
export default NotificationPage;
