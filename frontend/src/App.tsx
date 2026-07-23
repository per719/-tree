import { Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { CoursesPage } from './pages/CoursesPage';
import { CourseDetailPage } from './pages/CourseDetailPage';
import { LessonPage } from './pages/LessonPage';
import { ProgressPage } from './pages/ProgressPage';
import { AchievementsPage } from './pages/AchievementsPage';
import { CommunityPage } from './pages/CommunityPage';

function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/" element={
          <Layout>
            <HomePage />
          </Layout>
        } />
        <Route path="/courses" element={
          <Layout>
            <CoursesPage />
          </Layout>
        } />
        <Route path="/courses/:id" element={
          <Layout>
            <CourseDetailPage />
          </Layout>
        } />
        <Route path="/courses/:courseId/lessons/:lessonId" element={
          <Layout>
            <LessonPage />
          </Layout>
        } />
        <Route path="/progress" element={
          <Layout>
            <ProgressPage />
          </Layout>
        } />
        <Route path="/achievements" element={
          <Layout>
            <AchievementsPage />
          </Layout>
        } />
        <Route path="/community" element={
          <Layout>
            <CommunityPage />
          </Layout>
        } />
      </Routes>
    </AuthProvider>
  );
}

export default App;
