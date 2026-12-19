import { useRef, useState } from "react";
import useUpdateUserProfile from "../../hooks/useUpdateUserProfile";

const toFormData = (user) => ({
	fullName: user?.fullName || "",
	username: user?.username || "",
	email: user?.email || "",
	bio: user?.bio || "",
	link: user?.link || "",
	newPassword: "",
	currentPassword: "",
});

const Field = ({ label, as: Tag = "input", className = "", ...props }) => (
	<label className={`flex flex-col gap-1 ${className}`}>
		<span className='text-sm text-gray-300'>{label}</span>
		<Tag
			className={`w-full rounded border border-gray-500 bg-base-100 px-3 py-2 focus:outline-none focus:border-accent ${
				Tag === "textarea" ? "min-h-20" : "h-11"
			}`}
			{...props}
		/>
	</label>
);

const EditProfileModal = ({ authUser }) => {
	const dialogRef = useRef(null);
	const [formData, setFormData] = useState(() => toFormData(authUser));

	const { updateProfile, isUpdatingProfile } = useUpdateUserProfile();

	const handleOpen = () => {
		setFormData(toFormData(authUser));
		dialogRef.current.showModal();
	};

	const handleSubmit = async (e) => {
		e.preventDefault();
		try {
			await updateProfile(formData);
			dialogRef.current?.close();
		} catch {
			// the hook already shows the error; keep the form open so nothing is lost
		}
	};

	const field = (name) => ({
		name,
		value: formData[name],
		onChange: (e) => setFormData({ ...formData, [name]: e.target.value }),
	});

	return (
		<>
			<button type='button' className='btn btn-outline rounded-full btn-sm' onClick={handleOpen}>
				עריכת פרופיל
			</button>
			<dialog ref={dialogRef} className='modal' aria-label='עריכת פרופיל'>
				<div className='modal-box bg-base-200 border rounded-xl border-base-300 shadow-md'>
					<h3 className='font-bold text-lg mb-4'>עריכת פרופיל</h3>
					<form className='grid sm:grid-cols-2 gap-4' onSubmit={handleSubmit}>
						<Field label='שם מלא' type='text' {...field("fullName")} />
						<Field label='שם משתמש' type='text' dir='ltr' {...field("username")} />
						<Field label='אימייל' type='email' dir='ltr' {...field("email")} />
						<Field label='קישור' type='text' dir='ltr' {...field("link")} />
						<Field label='קצת עליי' as='textarea' className='sm:col-span-2' {...field("bio")} />
						<Field
							label='סיסמה נוכחית'
							type='password'
							dir='ltr'
							autoComplete='current-password'
							{...field("currentPassword")}
						/>
						<Field
							label='סיסמה חדשה'
							type='password'
							dir='ltr'
							autoComplete='new-password'
							{...field("newPassword")}
						/>
						<button
							className='btn btn-primary rounded-full btn-sm text-white sm:col-span-2'
							disabled={isUpdatingProfile}
						>
							{isUpdatingProfile ? "מעדכן..." : "עדכון"}
						</button>
					</form>
				</div>
				<form method='dialog' className='modal-backdrop'>
					<button className='outline-none'>סגירה</button>
				</form>
			</dialog>
		</>
	);
};
export default EditProfileModal;
