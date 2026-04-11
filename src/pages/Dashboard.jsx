import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import CourseCard from "../componenets/CourseCard";
import { createCourse, deleteCourse, getCourses, updateCourse } from "../api";

const emptyCourse = {
  title: "",
  details: "",
  semester: "",
  enrollStatus: "Open",
  emoji: "📘",
};

export default function Dashboard() {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [courseToDelete, setCourseToDelete] = useState(null);
  const [newCourse, setNewCourse] = useState(emptyCourse);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const user = JSON.parse(localStorage.getItem("user"));
  const token = localStorage.getItem("token");
  const isAdmin = user?.role === "ADMIN";

  useEffect(() => {
    if (!token || !user) {
      navigate("/");
      return;
    }

    fetchCourses();
  }, [navigate, token, user]);

  const fetchCourses = async () => {
    setError("");
    setLoading(true);

    try {
      const response = await getCourses();
      setCourses(
        response.data.map((course) => ({
          emoji: course.emoji ?? "📘",
          ...course,
        }))
      );
    } catch (err) {
      if (err.message.toLowerCase().includes("unauthorized")) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/");
        return;
      }
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  const handleAddCourse = async () => {
    if (!newCourse.title.trim()) return;

    setError("");
    setLoading(true);

    try {
      const response = await createCourse(newCourse);
      setCourses((prev) => [
        ...prev,
        {
          emoji: newCourse.emoji || "📘",
          ...response.data,
        },
      ]);
      setShowModal(false);
      setNewCourse(emptyCourse);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleEditCourse = (course) => {
    setEditingCourse(course);
    setNewCourse({
      title: course.title || "",
      details: course.details || "",
      semester: course.semester || "",
      enrollStatus: course.enrollStatus || "Open",
      emoji: course.emoji || "📘",
    });
    setShowModal(true);
  };

  const handleUpdateCourse = async () => {
    if (!newCourse.title.trim()) return;

    setError("");
    setLoading(true);

    try {
      const response = await updateCourse(editingCourse.id, newCourse);
      setCourses((prev) =>
        prev.map((course) =>
          course.id === editingCourse.id
            ? {
                emoji: newCourse.emoji || course.emoji || "📘",
                ...response.data,
              }
            : course
        )
      );
      setShowModal(false);
      setEditingCourse(null);
      setNewCourse(emptyCourse);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCourse = (course) => {
    setCourseToDelete(course);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (!courseToDelete) return;

    setError("");
    setLoading(true);

    try {
      await deleteCourse(courseToDelete.id);
      setCourses((prev) => prev.filter((course) => course.id !== courseToDelete.id));
      setShowDeleteModal(false);
      setCourseToDelete(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const cancelDelete = () => {
    setShowDeleteModal(false);
    setCourseToDelete(null);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingCourse(null);
    setNewCourse(emptyCourse);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <div className="bg-white/80 backdrop-blur-sm shadow-lg border-b border-white/20">
        <div className="flex justify-between items-center px-4 sm:px-8 py-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              MyCourses
            </h1>
            <p className="text-sm text-gray-500">Role: {user?.role || "Guest"}</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-blue-50 rounded-full">
              <span className="text-blue-600 text-sm">👋</span>
              <span className="text-blue-700 font-medium text-sm">Hello, {user?.name}</span>
            </div>
            <button
              onClick={handleLogout}
              className="px-3 sm:px-4 py-1.5 sm:py-2 bg-red-500 text-white rounded-lg text-xs sm:text-sm hover:bg-red-600 transition-all duration-200 shadow-md hover:shadow-lg"
            >
              Logout
            </button>
          </div>
        </div>
      </div>

      <div className="px-4 sm:px-8 py-4 sm:py-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 sm:mb-8 gap-4 sm:gap-0">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-1">Your Courses</h2>
            <p className="text-gray-600 text-sm sm:text-base">Manage and organize your learning journey.</p>
          </div>
          {isAdmin ? (
            <button
              onClick={() => setShowModal(true)}
              className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all duration-200 shadow-lg hover:shadow-xl flex items-center gap-2 w-full sm:w-auto justify-center font-semibold"
            >
              <span className="text-lg">+</span> Add Course
            </button>
          ) : (
            <div className="text-sm text-gray-500">Only admin users can add or edit courses.</div>
          )}
        </div>

        {error && (
          <div className="mb-4 rounded-xl bg-red-50 border border-red-100 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading && courses.length === 0 ? (
          <div className="py-14 text-center text-gray-600">Loading courses...</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {courses.length === 0 ? (
              <div className="col-span-full text-center py-12 sm:py-16">
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.5 }}
                  className="max-w-md mx-auto"
                >
                  <div className="text-6xl sm:text-8xl mb-6">📚</div>
                  <h3 className="text-xl sm:text-2xl font-semibold text-gray-800 mb-3">No courses yet</h3>
                  <p className="text-gray-500 text-base sm:text-lg mb-6 leading-relaxed">
                    Start your learning journey by adding your first course.
                  </p>
                  {isAdmin && (
                    <button
                      onClick={() => setShowModal(true)}
                      className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all duration-200 shadow-lg hover:shadow-xl font-semibold"
                    >
                      Add Your First Course
                    </button>
                  )}
                </motion.div>
              </div>
            ) : (
              courses.map((course) => (
                <CourseCard
                  key={course.id}
                  course={course}
                  isAdmin={isAdmin}
                  onEdit={() => handleEditCourse(course)}
                  onDelete={() => handleDeleteCourse(course)}
                />
              ))
            )}
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="bg-white/95 backdrop-blur-sm p-6 sm:p-8 rounded-2xl w-full max-w-md shadow-2xl border border-white/20"
          >
            <h2 className="text-xl sm:text-2xl font-semibold mb-6 text-center bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              {editingCourse ? "Edit Course" : "Add New Course"}
            </h2>

            <input
              type="text"
              placeholder="Course name"
              value={newCourse.title}
              onChange={(e) => setNewCourse({ ...newCourse, title: e.target.value })}
              className="w-full border border-gray-300 px-3 py-2 rounded-lg mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500 text-base"
            />

            <textarea
              placeholder="Course details"
              rows={3}
              value={newCourse.details}
              onChange={(e) => setNewCourse({ ...newCourse, details: e.target.value })}
              className="w-full border border-gray-300 px-3 py-2 rounded-lg mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500 text-base resize-none"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <input
                type="text"
                placeholder="Semester"
                value={newCourse.semester}
                onChange={(e) => setNewCourse({ ...newCourse, semester: e.target.value })}
                className="w-full border border-gray-300 px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-base"
              />
              <select
                value={newCourse.enrollStatus}
                onChange={(e) => setNewCourse({ ...newCourse, enrollStatus: e.target.value })}
                className="w-full border border-gray-300 px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-base"
              >
                <option value="Open">Open</option>
                <option value="Closed">Closed</option>
                <option value="Waitlist">Waitlist</option>
              </select>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">Choose an emoji</label>
              <div className="grid grid-cols-5 sm:flex sm:flex-wrap gap-2">
                {["📘", "💻", "📊", "🧠", "⚛️", "🎨", "📱", "🌐", "🔬", "🎵"].map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => setNewCourse({ ...newCourse, emoji })}
                    className={`p-2 rounded-lg border-2 transition-colors text-xl sm:text-base ${
                      newCourse.emoji === emoji
                        ? "border-blue-500 bg-blue-50"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <button
                onClick={handleCloseModal}
                className="px-3 sm:px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={editingCourse ? handleUpdateCourse : handleAddCourse}
                className="px-3 sm:px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                {editingCourse ? "Update" : "Add"}
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {showDeleteModal && courseToDelete && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="bg-white/95 backdrop-blur-sm p-6 sm:p-8 rounded-2xl w-full max-w-sm shadow-2xl border border-white/20"
          >
            <div className="text-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.1, type: "spring", stiffness: 200 }}
                className="text-5xl mb-4"
              >
                {courseToDelete.emoji || "📘"}
              </motion.div>
              <h2 className="text-xl sm:text-2xl font-semibold mb-3 text-gray-800">Delete Course</h2>
              <p className="text-gray-600 mb-8 leading-relaxed">
                Are you sure you want to delete <span className="font-semibold text-gray-800">"{courseToDelete.title}"</span>?
                <br />
                <span className="text-sm text-red-500 font-medium">This action cannot be undone.</span>
              </p>

              <div className="flex gap-3 justify-center">
                <button
                  onClick={cancelDelete}
                  className="px-6 py-3 text-sm border border-gray-300 rounded-xl hover:bg-gray-50 transition-all duration-200 font-medium"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmDelete}
                  className="px-6 py-3 text-sm bg-red-500 text-white rounded-xl hover:bg-red-600 transition-all duration-200 font-semibold shadow-lg hover:shadow-xl"
                >
                  Delete
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
