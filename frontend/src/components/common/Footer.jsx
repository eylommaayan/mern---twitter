const Footer = () => {
	return (
		<footer className='border-t border-base-300 p-4 text-center text-sm text-gray-400'>
			פרויקט לימודי של קורס תכנות{" "}
			{/* nofollow: this demo should not affect the search ranking of the linked site */}
			<a
				href='https://www.more-ways.co.il/'
				target='_blank'
				rel='nofollow noopener'
				className='text-accent hover:underline'
			>
				<bdi>More-Ways</bdi>
			</a>
		</footer>
	);
};
export default Footer;
