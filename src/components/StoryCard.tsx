import type { Story } from '../types';
import { motion } from 'framer-motion';

interface StoryCardProps {
  story: Story;
  onClick: (story: Story) => void;
}

export function StoryCard({ story, onClick }: StoryCardProps) {
  return (
    <motion.div
      className="cursor-pointer overflow-hidden rounded-3xl shadow-lg"
      onClick={() => onClick(story)}
      whileHover={{
        scale: 1.05,
        transition: { duration: 0.2 }
      }}
      whileTap={{ scale: 0.95 }}
    >
      <div className="relative aspect-[3/4] w-full bg-black">
        <img
          src={story.image}
          alt={story.name}
          className="h-full w-full object-cover"
          loading="eager" // đảm bảo GIF load ngay
        />
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent px-2 py-4">
          <h3 className="text-2xl sm:text-4xl font-bold text-white text-center">
            {story.name}
          </h3>
        </div>
      </div>
    </motion.div>
  );
}
