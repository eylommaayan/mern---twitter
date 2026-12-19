import { NavLink, Link } from "react-router-dom";
import { BiLogOut } from "react-icons/bi";
import { useQuery } from "@tanstack/react-query";

import Logo from "./Logo";
import { getNavItems } from "./navItems";
import useLogout from "../../hooks/useLogout";

export const MobileHeader = () => {
	const logout = useLogout();

	return (
		<header className='md:hidden sticky top-0 z-20 flex items-center justify-between px-4 py-2 bg-base-100 border-b border-base-300'>
			<Link to='/' className='flex items-center gap-2 font-bold text-white'>
				<Logo className='w-9 h-9' />
				More-Twitter
			</Link>
			<button type='button' className='p-2' aria-label='התנתקות' onClick={() => logout()}>
				<BiLogOut className='w-6 h-6' />
			</button>
		</header>
	);
};

export const MobileNav = () => {
	const { data: authUser } = useQuery({ queryKey: ["authUser"] });

	return (
		<nav
			aria-label='ניווט ראשי'
			className='md:hidden fixed bottom-0 inset-x-0 z-20 flex bg-base-100 border-t border-base-300 pb-[env(safe-area-inset-bottom)]'
		>
			{getNavItems(authUser?.username).map(({ to, label, icon }) => (
				<NavLink
					key={to}
					to={to}
					end
					className={({ isActive }) =>
						`flex-1 h-14 flex flex-col items-center justify-center gap-0.5 text-xs ${
							isActive ? "text-accent font-bold" : "text-gray-400"
						}`
					}
				>
					<span className='h-7 flex items-center'>
						{icon}
					</span>
					{label}
				</NavLink>
			))}
		</nav>
	);
};
