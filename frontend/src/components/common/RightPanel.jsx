import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";

import useFollow from "../../hooks/useFollow";

import RightPanelSkeleton from "../skeletons/RightPanelSkeleton";
import LoadingSpinner from "./LoadingSpinner";
import { getAvatar } from "../../utils/avatar";
import { apiFetch } from "../../utils/api";

const RightPanel = () => {
	const { data: suggestedUsers, isLoading } = useQuery({
		queryKey: ["suggestedUsers"],
		queryFn: async () => {
			try {
				const { res, data } = await apiFetch("/api/users/suggested");
				if (!res.ok) {
					throw new Error(data.error || "משהו השתבש, נסו שוב");
				}
				return data;
			} catch (error) {
				throw new Error(error.message);
			}
		},
	});

	const { data: authUser } = useQuery({ queryKey: ["authUser"] });
	const { follow, isPending, pendingUserId } = useFollow();
	const isFollowing = (user) => Boolean(authUser?.following?.includes(user._id));

	if (suggestedUsers?.length === 0) return <div className='md:w-64 w-0'></div>;

	return (
		<div className='hidden lg:block my-4 mx-2'>
			<div className='bg-base-200 p-4 rounded-xl sticky top-2'>
				<p className='font-bold'>אחרי מי לעקוב</p>
				<div className='flex flex-col gap-4'>
					{/* item */}
					{isLoading && (
						<>
							<RightPanelSkeleton />
							<RightPanelSkeleton />
							<RightPanelSkeleton />
							<RightPanelSkeleton />
						</>
					)}
					{!isLoading &&
						suggestedUsers?.map((user) => (
							<Link
								to={`/profile/${user.username}`}
								className='flex items-center justify-between gap-4'
								key={user._id}
							>
								<div className='flex gap-2 items-center'>
									<div className='avatar'>
										<div className='w-8 rounded-full'>
											<img src={getAvatar(user)} alt='' />
										</div>
									</div>
									<div className='flex flex-col'>
										<span className='font-semibold tracking-tight truncate w-28'>
											{user.fullName}
										</span>
										<span className='text-sm text-gray-400'><bdi>@{user.username}</bdi></span>
									</div>
								</div>
								<div>
									<button
										type='button'
										aria-pressed={isFollowing(user)}
										className={`btn rounded-full btn-sm min-w-20 ${
											isFollowing(user)
												? "btn-outline"
												: "bg-white text-black hover:bg-white hover:opacity-90"
										}`}
										onClick={(e) => {
											e.preventDefault();
											if (!isPending) follow(user._id);
										}}
									>
										{pendingUserId === user._id ? (
											<LoadingSpinner size='sm' />
										) : isFollowing(user) ? (
											"עוקב"
										) : (
											"מעקב"
										)}
									</button>
								</div>
							</Link>
						))}
				</div>
			</div>
		</div>
	);
};
export default RightPanel;