import { useState } from "react";
import { Link } from "react-router-dom";

import Logo from "../../../components/common/Logo";

import { FaUser } from "react-icons/fa";
import { MdPassword } from "react-icons/md";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "../../../utils/api";

const LoginPage = () => {
	const [formData, setFormData] = useState({
		username: "",
		password: "",
	});
	const queryClient = useQueryClient();

	const {
		mutate: loginMutation,
		isPending,
		isError,
		error,
	} = useMutation({
		mutationFn: async ({ username, password }) => {
			try {
				const { res, data } = await apiFetch("/api/auth/login", {
					method: "POST",
					headers: {
						"Content-Type": "application/json",
					},
					body: JSON.stringify({ username, password }),
				});

				if (!res.ok) {
					throw new Error(data.error || "משהו השתבש, נסו שוב");
				}
			} catch (error) {
				throw new Error(error.message);
			}
		},
		onSuccess: () => {
			// refetch the authUser
			queryClient.invalidateQueries({ queryKey: ["authUser"] });
		},
	});

	const handleSubmit = (e) => {
		e.preventDefault();
		loginMutation(formData);
	};

	const handleInputChange = (e) => {
		setFormData({ ...formData, [e.target.name]: e.target.value });
	};

	return (
		<div className='max-w-screen-xl mx-auto flex w-full py-10'>
			<div className='flex-1 hidden lg:flex items-center  justify-center'>
				<Logo className='w-2/3 max-w-sm' />
			</div>
			<div className='flex-1 flex flex-col justify-center items-center'>
				<form className='flex gap-4 flex-col' onSubmit={handleSubmit}>
					<Logo className='w-24 lg:hidden' />
					<p className='text-2xl font-bold text-white'>More-Twitter</p>
					<h1 className='text-4xl font-bold text-white'>בואו נתחיל.</h1>
					<label className='input border-gray-500 focus-within:border-accent focus-within:outline-none rounded flex items-center gap-2'>
						<FaUser />
						<input
							type='text'
							className='grow min-w-0 bg-transparent'
							placeholder='שם משתמש'
							name='username'
							onChange={handleInputChange}
							value={formData.username}
						/>
					</label>

					<label className='input border-gray-500 focus-within:border-accent focus-within:outline-none rounded flex items-center gap-2'>
						<MdPassword />
						<input
							type='password'
							className='grow min-w-0 bg-transparent'
							placeholder='סיסמה'
							name='password'
							onChange={handleInputChange}
							value={formData.password}
						/>
					</label>
					<button className='btn rounded-full btn-primary text-white'>
						{isPending ? "טוען..." : "התחברות"}
					</button>
					{isError && <p className='text-red-500'>{error.message}</p>}
				</form>
				<div className='flex flex-col gap-2 mt-4'>
					<p className='text-white text-lg'>עדיין אין לכם חשבון?</p>
					<Link to='/signup'>
						<button className='btn rounded-full btn-outline w-full'>הרשמה</button>
					</Link>
				</div>
			</div>
		</div>
	);
};
export default LoginPage;
