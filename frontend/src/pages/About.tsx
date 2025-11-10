const About = () => {
  return (
    <div className="min-h-screen bg-bglight dark:bg-bgdark py-16 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="font-body text-6xl text-black dark:text-white mb-8 text-center">
          ABOUT AFEMARKET
        </h1>

        <div className="bg-white dark:bg-gray-800 rounded-lg p-8 mb-8">
          <p className="font-display text-lg text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
            AfeMarket is a digital marketplace celebrating the rich cultural heritage of the Ibibio people.
            We connect talented artisans with customers who appreciate authentic, handcrafted goods.
          </p>
          <p className="font-display text-lg text-gray-700 dark:text-gray-300 leading-relaxed">
            Every product tells a story of tradition, skill, and passion. By shopping with us,
            you're not just buying a product—you're supporting local communities and preserving cultural traditions.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-primary/10 dark:bg-primary/5 rounded-lg p-6 text-center">
            <div className="text-4xl mb-3">🎨</div>
            <h3 className="font-body text-2xl text-black dark:text-white mb-2">
              AUTHENTIC
            </h3>
            <p className="font-display text-gray-700 dark:text-gray-300">
              Every item is handcrafted by skilled artisans
            </p>
          </div>

          <div className="bg-secondary/10 dark:bg-secondary/5 rounded-lg p-6 text-center">
            <div className="text-4xl mb-3">🤝</div>
            <h3 className="font-body text-2xl text-black dark:text-white mb-2">
              COMMUNITY
            </h3>
            <p className="font-display text-gray-700 dark:text-gray-300">
              Supporting local craftspeople and their families
            </p>
          </div>

          <div className="bg-primary/10 dark:bg-primary/5 rounded-lg p-6 text-center">
            <div className="text-4xl mb-3">🌍</div>
            <h3 className="font-body text-2xl text-black dark:text-white mb-2">
              CULTURE
            </h3>
            <p className="font-display text-gray-700 dark:text-gray-300">
              Preserving and celebrating Ibibio heritage
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;
