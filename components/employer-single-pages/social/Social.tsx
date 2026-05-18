interface SocialProps {
  socialLinkedIn?: string;
  socialTwitter?: string;
  socialFacebook?: string;
  socialInstagram?: string;
  socialYouTube?: string;
}

const Social = ({
  socialLinkedIn,
  socialTwitter,
  socialFacebook,
  socialInstagram,
  socialYouTube
}: SocialProps = {}) => {
  const socialContent = [
    { id: 1, icon: "fa-linkedin-in", link: socialLinkedIn, platform: "LinkedIn" },
    { id: 2, icon: "fa-twitter", link: socialTwitter, platform: "Twitter" },
    { id: 3, icon: "fa-facebook-f", link: socialFacebook, platform: "Facebook" },
    { id: 4, icon: "fa-instagram", link: socialInstagram, platform: "Instagram" },
    { id: 5, icon: "fa-youtube", link: socialYouTube, platform: "YouTube" },
  ].filter(item => item.link && item.link.trim() !== ''); // Only show platforms with actual links

  if (socialContent.length === 0) {
    return (
      <div className="text-sm text-gray-500 dark:text-gray-400">
        No social media links available
      </div>
    );
  }

  return (
    <div className="social-links">
      {socialContent.map((item) => (
        <a
          href={item.link}
          target="_blank"
          rel="noopener noreferrer"
          key={item.id}
          title={`Visit our ${item.platform} page`}
          className="mr-2 hover:opacity-80 transition-opacity"
        >
          <i className={`fab ${item.icon}`}></i>
        </a>
      ))}
    </div>
  );
};

export default Social;
