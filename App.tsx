import React, { useState } from 'react';
import { generateQuiz } from './services/geminiService';
import { Quiz, Question } from './types';
import { LoaderIcon } from './components/icons';

const QuizResults: React.FC<{ score: number; totalQuestions: number; onReset: () => void }> = ({ score, totalQuestions, onReset }) => {
    const percentage = totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;
    let message: string;
    let messageEmoji: string;

    if (percentage === 100) {
        message = "Perfect Score! You're a genius!";
        messageEmoji = "🎉";
    } else if (percentage >= 75) {
        message = "Great job! You really know your stuff.";
        messageEmoji = "👍";
    } else if (percentage >= 50) {
        message = "Not bad! Keep learning.";
        messageEmoji = "🤓";
    } else {
        message = "Don't give up! Every quiz is a learning opportunity.";
        messageEmoji = "🧠";
    }

    return (
        <div className="quiz-results">
            <h3>Quiz Complete! {messageEmoji}</h3>
            <p className="final-score">Your Score: <strong>{score} / {totalQuestions}</strong> ({percentage}%)</p>
            <p className="result-message">{message}</p>
            <button onClick={onReset} className="submit-btn">
              Create New Quiz
            </button>
        </div>
    );
};

const predefinedTopics = [
    '80s Pop Music',
    'American Football (NFL)',
    'Ancient Egypt',
    'Artificial Intelligence',
    'Australian Rules Football',
    'Badminton',
    'Baseball (MLB)',
    'Basketball (NBA)',
    'Blockchain Technology',
    'Boxing History',
    'Classic Literature',
    'Cricket',
    'Cycling (Tour de France)',
    'Film Noir',
    'Formula 1 Racing',
    'Golf Majors',
    'Greek Mythology',
    'History of Jazz',
    'Human Anatomy',
    'Ice Hockey (NHL)',
    'Impressionist Art',
    'JavaScript Fundamentals',
    'MMA (UFC)',
    'National Parks of the USA',
    'Olympic Games History',
    'Photosynthesis',
    'Quantum Physics',
    'React.js Hooks',
    'Rugby World Cup',
    'Skiing and Snowboarding',
    'Soccer (FIFA World Cup)',
    'Surfing',
    'Swimming',
    'Tennis Grand Slams',
    'The Amazon Rainforest',
    'The Beatles',
    'The Human Brain',
    'The Renaissance',
    'The Roman Empire',
    'The Solar System',
    'Track and Field',
    'Volcanoes of the World',
    'World War II',
    'Other'
].sort((a, b) => {
    if (a === 'Other') return 1;
    if (b === 'Other') return -1;
    return a.localeCompare(b);
});


const App: React.FC = () => {
  const [topic, setTopic] = useState(predefinedTopics[0]);
  const [customTopic, setCustomTopic] = useState('');
  const [quizTopic, setQuizTopic] = useState('');
  const [numQuestions, setNumQuestions] = useState(5);
  const [difficulty, setDifficulty] = useState('Medium');
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [userAnswers, setUserAnswers] = useState<Record<number, string>>({});

  const handleGenerateQuiz = async () => {
    const finalTopic = topic === 'Other' ? customTopic.trim() : topic;
    if (!finalTopic) {
      setError('Please select a topic, or choose "Other" and enter one.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setQuiz(null);
    setUserAnswers({});
    setQuizTopic(finalTopic);

    try {
      const generatedQuiz = await generateQuiz(finalTopic, numQuestions, difficulty);
      setQuiz(generatedQuiz);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAnswerSelect = (questionIndex: number, answer: string) => {
    if (userAnswers.hasOwnProperty(questionIndex)) {
      return; // Prevent changing answer
    }
    setUserAnswers(prev => ({
      ...prev,
      [questionIndex]: answer,
    }));
  };
  
  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      handleGenerateQuiz();
    }
  };

  const calculateScore = () => {
    if (!quiz) return 0;
    return quiz.reduce((score, question, index) => {
      if (userAnswers[index] === question.correctAnswer) {
        return score + 1;
      }
      return score;
    }, 0);
  };
  
  const getOptionClassName = (question: Question, option: string, index: number) => {
    const hasAnswered = userAnswers.hasOwnProperty(index);
    if (!hasAnswered) {
      return 'quiz-option';
    }

    const isCorrectAnswer = option === question.correctAnswer;
    const isSelectedAnswer = userAnswers[index] === option;

    if (isCorrectAnswer) return 'quiz-option correct';
    if (isSelectedAnswer && !isCorrectAnswer) return 'quiz-option incorrect';
    
    return 'quiz-option';
  };

  const resetQuiz = () => {
    setTopic(predefinedTopics[0]);
    setCustomTopic('');
    setQuizTopic('');
    setQuiz(null);
    setUserAnswers({});
    setError(null);
  }

  const score = calculateScore();
  const isQuizFinished = quiz ? Object.keys(userAnswers).length === quiz.length : false;


  return (
    <div className="container">
      <header>
        <h1>QuizSpark AI</h1>
        <p>Spark your curiosity with AI-powered quizzes on any topic!</p>
      </header>
      <main>
        {!quiz && (
          <div className="quiz-settings">
            <div className="option-item">
                <label htmlFor="topic">Topic</label>
                <select id="topic" value={topic} onChange={(e) => setTopic(e.target.value)} disabled={isLoading}>
                  {predefinedTopics.map(t => <option key={t} value={t}>{t === 'Other' ? 'Other...' : t}</option>)}
                </select>
            </div>
            {topic === 'Other' && (
              <div className="input-group">
                <input
                  type="text"
                  value={customTopic}
                  onChange={(e) => setCustomTopic(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Enter your custom topic"
                  aria-label="Custom quiz topic"
                  disabled={isLoading}
                />
              </div>
            )}
            
            <div className="options-container">
              <div className="option-item">
                <label htmlFor="numQuestions">Questions</label>
                <select id="numQuestions" value={numQuestions} onChange={(e) => setNumQuestions(Number(e.target.value))} disabled={isLoading}>
                  <option value={5}>5</option>
                  <option value={10}>10</option>
                  <option value={15}>15</option>
                </select>
              </div>
              <div className="option-item">
                <label htmlFor="difficulty">Difficulty</label>
                <select id="difficulty" value={difficulty} onChange={(e) => setDifficulty(e.target.value)} disabled={isLoading}>
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>
              </div>
            </div>

            <button onClick={handleGenerateQuiz} disabled={isLoading} className="generate-btn">
              {isLoading ? (
                <span className="loading-spinner"><LoaderIcon/></span>
              ) : (
                'Generate Quiz'
              )}
            </button>
          </div>
        )}

        {isLoading && !quiz && <p style={{textAlign: 'center', marginTop: '1rem'}}>Generating your quiz...</p>}

        {error && <p className="error-message">{error}</p>}
        
        {quiz && !isLoading && (
           <div className="quiz-container">
            <h2>Quiz on: {quizTopic}</h2>
            {isQuizFinished ? (
              <QuizResults score={score} totalQuestions={quiz.length} onReset={resetQuiz} />
            ) : (
              <p className="score">Score: {score} / {quiz.length}</p>
            )}
            
            {quiz.map((q, index) => {
                const hasAnswered = userAnswers.hasOwnProperty(index);
                return (
                    <div key={index} className="question-card">
                        <p className="question-text"><strong>{index + 1}.</strong> {q.question}</p>
                        <div className="options-grid">
                            {q.options.map((option, optionIndex) => (
                                <button
                                    key={optionIndex}
                                    className={getOptionClassName(q, option, index)}
                                    onClick={() => handleAnswerSelect(index, option)}
                                    disabled={hasAnswered}
                                    aria-pressed={userAnswers[index] === option}
                                >
                                    {option}
                                </button>
                            ))}
                        </div>
                        {hasAnswered && (
                            <div className="explanation-box">
                                <p><strong>Explanation:</strong> {q.explanation}</p>
                            </div>
                        )}
                    </div>
                );
            })}
           </div>
        )}

      </main>
    </div>
  );
};

export default App;