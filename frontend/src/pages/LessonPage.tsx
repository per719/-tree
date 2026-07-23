import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, RotateCcw, CheckCircle, XCircle, Volume2, Mic, Clock } from 'lucide-react';
import { coursesAPI, progressAPI } from '../services/api';
import type { Course, Lesson } from '../types';

export const LessonPage = () => {
  const { courseId, lessonId } = useParams<{ courseId: string; lessonId: string }>();
  const navigate = useNavigate();
  const [course, setCourse] = useState<Course | null>(null);
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [currentExercise, setCurrentExercise] = useState(0);
  const [answers, setAnswers] = useState<(string | string[] | { [key: string]: string })[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [score, setScore] = useState(0);
  const [timeSpent, setTimeSpent] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const timerRef = useRef<number | null>(null);
  const recordingTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [courseRes] = await Promise.all([
          coursesAPI.getById(courseId!),
        ]);
        setCourse(courseRes.data);
        const lessonData = courseRes.data.lessons.find((l) => l._id === lessonId);
        setLesson(lessonData || null);
        setAnswers(new Array(lessonData?.exercises.length || 0).fill(''));
      } catch (error) {
        console.error('Failed to fetch data:', error);
      }
    };

    fetchData();

    timerRef.current = window.setInterval(() => {
      setTimeSpent((prev) => prev + 1);
    }, 1000);

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
      }
    };
  }, [courseId, lessonId]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleAnswerChange = (index: number, value: string | string[] | Record<string, string>) => {
    const newAnswers = [...answers];
    newAnswers[index] = value;
    setAnswers(newAnswers);
  };

  const handleChoiceSelect = (index: number, option: string) => {
    handleAnswerChange(index, option);
  };

  const toggleRecording = () => {
    if (isRecording) {
      setIsRecording(false);
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
      }
    } else {
      setIsRecording(true);
      setRecordingTime(0);
      recordingTimerRef.current = window.setInterval(() => {
        setRecordingTime((prev) => prev + 1);
      }, 1000);
    }
  };

  const submitExercise = () => {
    setShowResults(true);
    let correct = 0;
    lesson?.exercises.forEach((ex, idx) => {
      const userAnswer = answers[idx];
      if (Array.isArray(ex.answer)) {
        if (Array.isArray(userAnswer) &&
          ex.answer.length === userAnswer.length &&
          ex.answer.every((a) => userAnswer.includes(a))) {
          correct++;
        }
      } else {
        if (userAnswer === ex.answer) {
          correct++;
        }
      }
    });
    setScore(Math.round((correct / (lesson?.exercises.length || 1)) * 100));
  };

  const completeLesson = async () => {
    try {
      await progressAPI.updateLesson({
        courseId: courseId!,
        lessonId: lessonId!,
        score,
        completed: true,
        timeSpent,
      });
      navigate(`/courses/${courseId}`);
    } catch (error) {
      console.error('Failed to update progress:', error);
    }
  };

  const resetExercise = () => {
    setShowResults(false);
    setAnswers(new Array(lesson?.exercises.length || 0).fill(''));
    setScore(0);
  };

  const goToNextLesson = () => {
    if (!course) return;
    const currentIndex = course.lessons.findIndex((l) => l._id === lessonId);
    if (currentIndex < course.lessons.length - 1) {
      navigate(`/courses/${courseId}/lessons/${course.lessons[currentIndex + 1]._id}`);
    } else {
      navigate(`/courses/${courseId}`);
    }
  };

  const goToPrevLesson = () => {
    if (!course) return;
    const currentIndex = course.lessons.findIndex((l) => l._id === lessonId);
    if (currentIndex > 0) {
      navigate(`/courses/${courseId}/lessons/${course.lessons[currentIndex - 1]._id}`);
    } else {
      navigate(`/courses/${courseId}`);
    }
  };

  if (!lesson || !course) {
    return <div className="text-center py-12">加载中...</div>;
  }

  const currentEx = lesson.exercises[currentExercise];

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={() => navigate(`/courses/${courseId}`)}
          className="flex items-center text-gray-600 hover:text-gray-800"
        >
          <ChevronLeft className="w-5 h-5 mr-2" />
          返回课程
        </button>
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 text-gray-600">
            <Clock className="w-5 h-5" />
            <span>{formatTime(timeSpent)}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={goToPrevLesson}
              disabled={course.lessons.findIndex((l) => l._id === lessonId) === 0}
              className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <span className="text-sm text-gray-600">
              {currentExercise + 1} / {lesson.exercises.length}
            </span>
            <button
              onClick={goToNextLesson}
              disabled={currentExercise === lesson.exercises.length - 1}
              className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      <div className="card mb-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-4">{lesson.title}</h1>
        <div className="prose prose-lg text-gray-600">
          {lesson.content.split('\n').map((paragraph, idx) => (
            <p key={idx} className="mb-4">{paragraph}</p>
          ))}
        </div>
      </div>

      {showResults ? (
        <div className="card text-center">
          <div className={`w-24 h-24 mx-auto mb-6 rounded-full flex items-center justify-center ${
            score >= 80 ? 'bg-green-100' : score >= 60 ? 'bg-yellow-100' : 'bg-red-100'
          }`}>
            <span className={`text-4xl font-bold ${
              score >= 80 ? 'text-green-600' : score >= 60 ? 'text-yellow-600' : 'text-red-600'
            }`}>
              {score}
            </span>
          </div>
          <h2 className="text-xl font-semibold text-gray-800 mb-4">
            {score >= 80 ? '太棒了！' : score >= 60 ? '做得不错！' : '继续加油！'}
          </h2>
          <div className="space-y-4 mb-8">
            {lesson.exercises.map((ex, idx) => {
              const userAnswer = answers[idx];
              const isCorrect = Array.isArray(ex.answer)
                ? Array.isArray(userAnswer) &&
                  ex.answer.length === userAnswer.length &&
                  ex.answer.every((a) => userAnswer.includes(a))
                : userAnswer === ex.answer;
              return (
                <div key={idx} className={`p-4 rounded-lg ${
                  isCorrect ? 'bg-green-50' : 'bg-red-50'
                }`}>
                  <div className="flex items-start gap-3">
                    {isCorrect ? (
                      <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0 mt-1" />
                    ) : (
                      <XCircle className="w-6 h-6 text-red-600 flex-shrink-0 mt-1" />
                    )}
                    <div>
                      <p className="font-medium text-gray-800 mb-2">{ex.question}</p>
                      <p className="text-sm text-gray-500">
                        您的答案: <span className={isCorrect ? 'text-green-600' : 'text-red-600'}>
                          {Array.isArray(userAnswer) ? userAnswer.join(', ') : typeof userAnswer === 'object' ? JSON.stringify(userAnswer) : userAnswer}
                        </span>
                      </p>
                      {!isCorrect && (
                        <p className="text-sm text-green-600 mt-1">
                          正确答案: {Array.isArray(ex.answer) ? ex.answer.join(', ') : typeof ex.answer === 'object' ? JSON.stringify(ex.answer) : ex.answer}
                        </p>
                      )}
                      <p className="text-sm text-gray-500 mt-2">{ex.explanation}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="flex justify-center gap-4">
            <button onClick={resetExercise} className="btn-secondary flex items-center gap-2">
              <RotateCcw className="w-4 h-4" />
              重新练习
            </button>
            <button onClick={completeLesson} className="btn-primary">
              完成课程
            </button>
          </div>
        </div>
      ) : (
        <div className="card">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-800">练习 {currentExercise + 1}</h3>
            <span className={`badge ${
              currentEx.type === 'choice' ? 'bg-blue-100 text-blue-700' :
              currentEx.type === 'fill' ? 'bg-green-100 text-green-700' :
              currentEx.type === 'match' ? 'bg-purple-100 text-purple-700' :
              currentEx.type === 'speaking' ? 'bg-orange-100 text-orange-700' :
              'bg-pink-100 text-pink-700'
            }`}>
              {currentEx.type === 'choice' ? '选择题' :
               currentEx.type === 'fill' ? '填空题' :
               currentEx.type === 'match' ? '匹配题' :
               currentEx.type === 'speaking' ? '口语题' :
               '听力题'}
            </span>
          </div>

          <p className="text-lg text-gray-800 mb-6">{currentEx.question}</p>

          {currentEx.type === 'choice' && (
            <div className="space-y-3">
              {currentEx.options?.map((option, idx) => (
                <button
                  key={idx}
                  onClick={() => handleChoiceSelect(currentExercise, option)}
                  className={`w-full p-4 rounded-lg border-2 text-left transition-all duration-200 ${
                    answers[currentExercise] === option
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-blue-300'
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
          )}

          {currentEx.type === 'fill' && (
            <input
              type="text"
              value={answers[currentExercise] as string || ''}
              onChange={(e) => handleAnswerChange(currentExercise, e.target.value)}
              className="input-field text-lg"
              placeholder="输入答案..."
            />
          )}

          {currentEx.type === 'match' && (
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-medium text-gray-700 mb-4">左侧项目</h4>
                <div className="space-y-3">
                  {Object.keys(currentEx.answer as Record<string, string>).map((key) => (
                    <div key={key} className="p-4 bg-gray-50 rounded-lg">
                      {key}
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <h4 className="font-medium text-gray-700 mb-4">匹配右侧</h4>
                <div className="space-y-3">
                  {Object.values(currentEx.answer as Record<string, string>).map((value) => (
                    <button
                      key={value}
                      onClick={() => {
                        const currentAnswer = (answers[currentExercise] as Record<string, string>) || {};
                        const matchedKey = Object.keys(currentAnswer).find((k) => currentAnswer[k] === value);
                        if (matchedKey) {
                          delete currentAnswer[matchedKey];
                        } else {
                          const unmatchedKey = Object.keys(currentEx.answer as Record<string, string>).find(
                            (k) => !(k in currentAnswer)
                          );
                          if (unmatchedKey) {
                            currentAnswer[unmatchedKey] = value;
                          }
                        }
                        handleAnswerChange(currentExercise, { ...currentAnswer });
                      }}
                      className={`p-4 rounded-lg border-2 text-left transition-all duration-200 ${
                        Object.values((answers[currentExercise] as Record<string, string>) || {}).includes(value)
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-blue-300'
                      }`}
                    >
                      {value}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {currentEx.type === 'speaking' && (
            <div className="text-center">
              <button
                onClick={toggleRecording}
                className={`w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-4 transition-all duration-200 ${
                  isRecording
                    ? 'bg-red-500 animate-pulse'
                    : 'bg-gradient-to-br from-orange-400 to-red-500 hover:scale-105'
                }`}
              >
                <Mic className="w-12 h-12 text-white" />
              </button>
              <p className="text-lg text-gray-600 mb-2">
                {isRecording ? '正在录音...' : '点击按钮开始录音'}
              </p>
              {isRecording && (
                <p className="text-xl font-bold text-orange-600">{formatTime(recordingTime)}</p>
              )}
              <input
                type="text"
                value={answers[currentExercise] as string || ''}
                onChange={(e) => handleAnswerChange(currentExercise, e.target.value)}
                className="input-field mt-6"
                placeholder="输入您说的内容..."
              />
            </div>
          )}

          {currentEx.type === 'listening' && (
            <div className="text-center">
              <button
                className="w-20 h-20 rounded-full bg-gradient-to-br from-purple-400 to-pink-500 flex items-center justify-center mx-auto mb-4 hover:scale-105 transition-transform duration-200"
              >
                <Volume2 className="w-10 h-10 text-white" />
              </button>
              <p className="text-lg text-gray-600 mb-4">点击播放音频</p>
              {currentEx.options?.map((option, idx) => (
                <button
                  key={idx}
                  onClick={() => handleChoiceSelect(currentExercise, option)}
                  className={`w-full p-4 rounded-lg border-2 text-left transition-all duration-200 mb-3 ${
                    answers[currentExercise] === option
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-blue-300'
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
          )}

          <div className="mt-8 flex justify-between">
            <button
              onClick={() => setCurrentExercise(Math.max(0, currentExercise - 1))}
              disabled={currentExercise === 0}
              className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              上一题
            </button>
            {currentExercise === lesson.exercises.length - 1 ? (
              <button onClick={submitExercise} className="btn-primary">
                提交答案
              </button>
            ) : (
              <button
                onClick={() => setCurrentExercise(Math.min(lesson.exercises.length - 1, currentExercise + 1))}
                className="btn-primary"
              >
                下一题
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
