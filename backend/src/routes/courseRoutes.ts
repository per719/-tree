import express from 'express';
import {
  getAllCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
  getCourseLessons,
  getLessonById,
} from '../controllers/courseController';
import { authenticate } from '../middleware/auth';

const router = express.Router();

router.get('/', getAllCourses);
router.get('/:id', getCourseById);
router.post('/', authenticate, createCourse);
router.put('/:id', authenticate, updateCourse);
router.delete('/:id', authenticate, deleteCourse);
router.get('/:id/lessons', getCourseLessons);
router.get('/:courseId/lessons/:lessonId', getLessonById);

export default router;
