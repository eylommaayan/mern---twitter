import { Link, NavLink } from "react-router-dom";
import { BiLogOut } from "react-icons/bi";
import { useQuery } from "@tanstack/react-query";

import Logo from "./Logo";
import { getNavItems } from "./navItems";
import useLogout from "../../hooks/useLogout";
import { getAvatar } from "../../utils/avatar";

// Desktop only; below md the MobileHeader and MobileNav take over
const Sidebar = () => {
	const logout = useLogout();
	const { data: authUser } = useQuery({ queryKey: ["authUser"] });

	return (
		<div className='hidden md:block flex-[2_2_0] max-w-52'>
			<div className='sticky top-0 h-screen flex flex-col border-e border-base-300 px-2'>
				<Link to='/' className='flex items-center gap-2 py-3'>
					<Logo className='w-12 h-12' />
					<span className='font-bold text-lg text-white'>More-Twitter</span>
				</Link>
				<nav aria-label='ניווט ראשי' className='flex flex-col gap-2 mt-2'>
					{getNavItems(authUser?.username).map(({ to, label, icon }) => (
						<NavLink
							key={to}
							to={to}
							end
							className={({ isActive }) =>
								`flex gap-3 items-center hover:bg-base-300 transition-colors rounded-full py-2 ps-3 pe-5 max-w-fit text-lg ${
									isActive ? "text-accent font-bold" : ""
								}`
							}
						>
							<span className='w-7 flex justify-center'>
								{icon}
							</span>
							{label}
						</NavLink>
					))}
				</nav>
				{authUser && (
					<div className='mt-auto mb-6 flex gap-2 items-center'>
						<Link
							to={`/profile/${authUser.username}`}
							className='flex flex-1 min-w-0 gap-2 items-center hover:bg-base-300 transition-colors p-2 rounded-full'
						>
							<img src={getAvatar(authUser)} alt='' className='w-8 h-8 rounded-full object-cover' />
							<div className='min-w-0'>
								<p className='text-white font-bold text-sm truncate'>{authUser.fullName}</p>
								<p className='text-gray-400 text-sm truncate'>
									<bdi>@{authUser.username}</bdi>
								</p>
							</div>
						</Link>
						<button
							type='button'
							className='p-2 rounded-full hover:bg-base-300'
							aria-label='התנתקות'
							onClick={() => logout()}
						>
							<BiLogOut className='w-5 h-5' />
						</button>
					</div>
				)}
			</div>
		</div>
	);
};
export default Sidebar;
