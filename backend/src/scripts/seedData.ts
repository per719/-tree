import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Course from '../models/Course';
import Achievement from '../models/Achievement';

dotenv.config();

const courses = [
  {
    title: '英语基础入门',
    language: '英语',
    level: '初级',
    description: '从零开始学习英语，掌握基础词汇和语法，建立英语学习的坚实基础。',
    coverImage: '',
    lessons: [
      {
        title: '基础词汇：问候与自我介绍',
        type: 'vocabulary',
        content: '在本节课程中，您将学习基本的英语问候语和自我介绍表达。\n\n核心词汇：\n- Hello / Hi - 你好\n- Good morning / afternoon / evening - 早上好/下午好/晚上好\n- My name is... - 我的名字是...\n- Nice to meet you - 很高兴认识你\n- How are you? - 你好吗？\n\n常用句型：\n- I am [name]. - 我是[name]。\n- I am from [country]. - 我来自[country]。\n- I am [age] years old. - 我[age]岁。',
        duration: 15,
        order: 1,
        exercises: [
          {
            type: 'choice',
            question: '选择正确的问候语："Good ______" (下午)',
            options: ['morning', 'afternoon', 'evening', 'night'],
            answer: 'afternoon',
            explanation: '"Good afternoon" 是下午的问候语，通常用于12:00-18:00之间。',
          },
          {
            type: 'fill',
            question: '完成句子：My name ______ John.',
            answer: 'is',
            explanation: '主语是单数第三人称，be动词应该用"is"。',
          },
        ],
      },
      {
        title: '基础语法：一般现在时',
        type: 'grammar',
        content: '一般现在时用于表示经常性、习惯性的动作或客观事实。\n\n基本结构：\n- 主语 + 动词原形（第一、二人称和复数）\n- 主语 + 动词s/es（第三人称单数）\n\n动词第三人称单数变化规则：\n1. 一般动词直接加s：work → works\n2. 以s/x/sh/ch/o结尾的动词加es：go → goes\n3. 以辅音字母+y结尾的动词，变y为i再加es：study → studies\n\n例句：\n- I eat breakfast every day.\n- She works in an office.\n- They play soccer on weekends.',
        duration: 20,
        order: 2,
        exercises: [
          {
            type: 'choice',
            question: 'She ______ to school every day.',
            options: ['go', 'goes', 'going', 'went'],
            answer: 'goes',
            explanation: '主语是第三人称单数"She"，动词go需要变为goes。',
          },
          {
            type: 'fill',
            question: 'He ______ (study) English every night.',
            answer: 'studies',
            explanation: '动词study以辅音字母+y结尾，第三人称单数需要变y为i再加es。',
          },
        ],
      },
      {
        title: '口语练习：日常对话',
        type: 'speaking',
        content: '练习日常对话场景，提高口语表达能力。\n\n场景对话示例：\n\nA: Hello! How are you?\nB: Hi! I am fine, thank you. And you?\nA: I am good too. What is your name?\nB: My name is Sarah. Nice to meet you.\nA: Nice to meet you too, Sarah. Where are you from?\nB: I am from Canada.\n\n练习要点：\n1. 注意语音语调的自然表达\n2. 练习正确的发音\n3. 尝试流利地进行对话',
        duration: 25,
        order: 3,
        exercises: [
          {
            type: 'speaking',
            question: '请朗读并录制以下句子：\n"Hello, my name is [你的名字]. I am learning English and I am enjoying it very much."',
            answer: '',
            explanation: '这是一个自我介绍的基本句型，注意连读和语调。',
          },
        ],
      },
      {
        title: '听力训练：简短对话',
        type: 'listening',
        content: '通过听力练习提高理解能力。\n\n听力材料内容：\n对话1：\nA: Excuse me, where is the library?\nB: It is on the second floor.\nA: Thank you very much.\nB: You are welcome.\n\n对话2：\nA: What time is it?\nB: It is three o\'clock.\nA: Oh, I am late for my class!\nB: Hurry up then!',
        duration: 20,
        order: 4,
        exercises: [
          {
            type: 'listening',
            question: 'Where is the library?',
            options: ['First floor', 'Second floor', 'Third floor', 'Basement'],
            answer: 'Second floor',
            explanation: '根据对话，图书馆在二楼。',
          },
        ],
      },
    ],
    totalXP: 500,
    estimatedHours: 2,
    tags: ['基础', '入门', '日常英语'],
    popularity: 100,
  },
  {
    title: '日语初级课程',
    language: '日语',
    level: '初级',
    description: '学习日语基础，掌握五十音图、基础词汇和日常会话。',
    coverImage: '',
    lessons: [
      {
        title: '五十音图：清音',
        type: 'vocabulary',
        content: '五十音图是日语发音的基础。本节学习清音部分。\n\nあ行：\nあ(a) い(i) う(u) え(e) お(o)\n\nか行：\nか(ka) き(ki) く(ku) け(ke) こ(ko)\n\nさ行：\nさ(sa) し(shi) す(su) せ(se) そ(so)\n\nた行：\nた(ta) ち(chi) つ(tsu) て(te) と(to)\n\nな行：\nな(na) に(ni) ぬ(nu) ね(ne) の(no)',
        duration: 25,
        order: 1,
        exercises: [
          {
            type: 'choice',
            question: '「か」的发音是？',
            options: ['ka', 'sa', 'ta', 'na'],
            answer: 'ka',
            explanation: '「か」属于か行，发音为ka。',
          },
        ],
      },
      {
        title: '基础语法：助词',
        type: 'grammar',
        content: '日语中的助词非常重要，用于表示词语之间的关系。\n\n常用助词：\n- は(wa)：表示主题\n  私は学生です。(我是学生。)\n\n- が(ga)：表示主语\n  りんごが好きです。(我喜欢苹果。)\n\n- を(o)：表示宾语\n  ご飯を食べます。(吃饭。)\n\n- に(ni)：表示地点、时间\n  学校に行きます。(去学校。)\n  九時に起きます。(九点起床。)',
        duration: 20,
        order: 2,
        exercises: [
          {
            type: 'fill',
            question: '私______日本人です。',
            answer: 'は',
            explanation: '这里需要用「は」表示主题"我"。',
          },
        ],
      },
    ],
    totalXP: 400,
    estimatedHours: 1.5,
    tags: ['日语', '五十音', '基础'],
    popularity: 80,
  },
  {
    title: '韩语入门课程',
    language: '韩语',
    level: '初级',
    description: '从零开始学习韩语，掌握韩文字母和基础对话。',
    coverImage: '',
    lessons: [
      {
        title: '韩文字母：辅音和元音',
        type: 'vocabulary',
        content: '韩文（Hangul）是表音文字，由辅音和元音组成。\n\n基础辅音：\nㄱ(g/k) ㄷ(d/t) ㅂ(b/p) ㅅ(s) ㅈ(j)\nㄲ(kk) ㄸ(tt) ㅃ(pp) ㅆ(ss) ㅉ(jj)\n\n基础元音：\nㅏ(a) ㅑ(ya) ㅓ(eo) ㅕ(yeo)\nㅗ(o) ㅛ(yo) ㅜ(u) ㅠ(yu)\n\n音节组成：辅音 + 元音\n가(ga) 나(na) 다(da) 라(ra)',
        duration: 25,
        order: 1,
        exercises: [
          {
            type: 'choice',
            question: '「가」的发音是？',
            options: ['ga', 'ka', 'na', 'da'],
            answer: 'ga',
            explanation: '「가」由辅音ㄱ和元音ㅏ组成，发音为ga。',
          },
        ],
      },
    ],
    totalXP: 300,
    estimatedHours: 1,
    tags: ['韩语', '韩文字母', '入门'],
    popularity: 60,
  },
  {
    title: '英语进阶课程',
    language: '英语',
    level: '中级',
    description: '深入学习英语语法和词汇，提高综合语言能力。',
    coverImage: '',
    lessons: [
      {
        title: '时态：现在完成时',
        type: 'grammar',
        content: '现在完成时表示过去发生的动作对现在产生的影响。\n\n结构：\n- 肯定句：have/has + 过去分词\n- 否定句：have/has not + 过去分词\n- 疑问句：Have/Has + 主语 + 过去分词\n\n例句：\n- I have finished my homework.\n- She has traveled to many countries.\n- They have lived here for 10 years.',
        duration: 25,
        order: 1,
        exercises: [
          {
            type: 'fill',
            question: 'I ______ (finish) my work already.',
            answer: 'have finished',
            explanation: 'already通常与现在完成时连用，表示动作已经完成。',
          },
        ],
      },
    ],
    totalXP: 800,
    estimatedHours: 3,
    tags: ['进阶', '语法', '时态'],
    popularity: 70,
  },
];

const achievements = [
  {
    title: '初学者',
    description: '完成第一节课学习',
    icon: '🌱',
    type: 'lesson',
    condition: { type: 'completed_lessons', value: 1 },
    xpReward: 50,
    rarity: 'common',
  },
  {
    title: '学习达人',
    description: '完成10节课学习',
    icon: '📚',
    type: 'lesson',
    condition: { type: 'completed_lessons', value: 10 },
    xpReward: 200,
    rarity: 'rare',
  },
  {
    title: '坚持不懈',
    description: '连续学习7天',
    icon: '🔥',
    type: 'streak',
    condition: { type: 'streak_days', value: 7 },
    xpReward: 300,
    rarity: 'rare',
  },
  {
    title: '课程专家',
    description: '完成一个完整课程',
    icon: '🏆',
    type: 'course',
    condition: { type: 'completed_courses', value: 1 },
    xpReward: 500,
    rarity: 'epic',
  },
  {
    title: '积分大师',
    description: '累计获得1000积分',
    icon: '⭐',
    type: 'score',
    condition: { type: 'total_xp', value: 1000 },
    xpReward: 400,
    rarity: 'epic',
  },
  {
    title: '传奇学者',
    description: '连续学习30天',
    icon: '👑',
    type: 'streak',
    condition: { type: 'streak_days', value: 30 },
    xpReward: 1000,
    rarity: 'legendary',
  },
];

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/language-learning-platform');
    console.log('Connected to MongoDB');

    await Course.deleteMany({});
    await Achievement.deleteMany({});

    await Course.insertMany(courses);
    await Achievement.insertMany(achievements);

    console.log('Data seeded successfully');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedData();
