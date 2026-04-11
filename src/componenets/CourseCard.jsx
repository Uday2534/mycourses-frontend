import { motion } from "framer-motion";

export default function CourseCard({ course, onEdit, onDelete, isAdmin }) {
  return (
    <motion.div
      className="bg-white/80 backdrop-blur-sm border border-white/50 rounded-2xl p-4 sm:p-6 shadow-lg hover:shadow-2xl transition-all duration-300 group"
    >
      <div className="flex items-start gap-3 mb-4">
        <motion.span
          className="text-2xl"
          whileHover={{ scale: 1.1 }}
          transition={{ type: "spring", stiffness: 400 }}
        >
          {course.emoji ?? "📘"}
        </motion.span>
        <div className="flex-1">
          <h2 className="text-base sm:text-lg font-semibold text-gray-800 truncate group-hover:text-blue-600 transition-colors">
            {course.title}
          </h2>
          <div className="mt-2 flex flex-wrap gap-2 text-xs text-gray-500">
            <span>{course.semester || "Semester TBD"}</span>
            <span className="px-2 py-1 rounded-full bg-blue-50 text-blue-700">{course.enrollStatus || "Open"}</span>
          </div>
        </div>
      </div>

      <p className="text-gray-500 text-sm mb-4 leading-relaxed">
        {course.details || "No description provided yet."}
      </p>

      {isAdmin && (
        <div className="flex gap-2">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onEdit}
            className="flex-1 px-3 py-2 text-sm border border-blue-300 text-blue-600 rounded-xl hover:bg-blue-50 hover:border-blue-400 transition-all duration-200 font-medium shadow-sm hover:shadow-md"
          >
            Edit
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onDelete}
            className="flex-1 px-3 py-2 text-sm border border-red-300 text-red-500 rounded-xl hover:bg-red-50 hover:border-red-400 transition-all duration-200 font-medium shadow-sm hover:shadow-md"
          >
            Delete
          </motion.button>
        </div>
      )}
    </motion.div>
  );
}
