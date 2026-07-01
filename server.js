const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

const DB_FILE = path.join(__dirname, 'database.json');

function loadDB() {
    try {
        if (fs.existsSync(DB_FILE)) {
            return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
        }
    } catch (e) {}
    return { users: [], courses: [], enrollments: [], quizAttempts: [], messages: [], profiles: [] };
}

function saveDB() {
    fs.writeFileSync(DB_FILE, JSON.stringify(DB, null, 2));
}

const DB = loadDB();

// ==================== LEAGUE SYSTEM ====================
const LEAGUES = [
    { name: 'Bronze', minPoints: 0, icon: '🥉', color: '#cd7f32', bg: '#f5e6d3' },
    { name: 'Silver', minPoints: 200, icon: '🥈', color: '#c0c0c0', bg: '#f0f0f0' },
    { name: 'Gold', minPoints: 500, icon: '🥇', color: '#ffd700', bg: '#fff8e1' },
    { name: 'Platinum', minPoints: 1000, icon: '💎', color: '#e5e4e2', bg: '#f5f5ff' },
    { name: 'Diamond', minPoints: 2000, icon: '👑', color: '#b9f2ff', bg: '#e6f7ff' },
    { name: 'Legend', minPoints: 5000, icon: '⭐', color: '#ff6b6b', bg: '#fff0f0' }
];

function getLeague(points) {
    let league = LEAGUES[0];
    for (const l of LEAGUES) {
        if (points >= l.minPoints) league = l;
    }
    return league;
}

// ==================== THEMES ====================
const THEMES = {
    default: { primary: '#6366f1', secondary: '#8b5cf6', bg: '#f1f5f9', card: '#ffffff', text: '#0f172a' },
    dark: { primary: '#818cf8', secondary: '#a78bfa', bg: '#0f172a', card: '#1e293b', text: '#f1f5f9' },
    ocean: { primary: '#0ea5e9', secondary: '#06b6d4', bg: '#ecfdf5', card: '#ffffff', text: '#0f172a' },
    sunset: { primary: '#f43f5e', secondary: '#fb7185', bg: '#fff7ed', card: '#ffffff', text: '#0f172a' },
    forest: { primary: '#22c55e', secondary: '#4ade80', bg: '#f0fdf4', card: '#ffffff', text: '#0f172a' },
    purple: { primary: '#8b5cf6', secondary: '#a78bfa', bg: '#faf5ff', card: '#ffffff', text: '#0f172a' },
    midnight: { primary: '#6366f1', secondary: '#818cf8', bg: '#0f0f1a', card: '#1a1a2e', text: '#e2e8f0' }
};

// ==================== 12 COURSES ====================
if (DB.courses.length === 0) {
    DB.courses = [
        {
            id: 'c1',
            title: 'Python Programming Pro',
            description: 'Complete Python programming from basics to advanced with real-world projects.',
            duration: '40 hours',
            level: 'Beginner',
            rating: 4.9,
            students: 12500,
            category: 'Programming',
            image: '🐍',
            lessons: ['Python Basics', 'Data Structures', 'OOP', 'Libraries', 'Web Scraping', 'Flask/Django', 'APIs'],
            resources: [
                { name: 'Python Tutorial - W3Schools', url: 'https://www.w3schools.com/python/' },
                { name: 'Python Official Docs', url: 'https://docs.python.org/3/' },
                { name: 'Real Python Tutorials', url: 'https://realpython.com/' },
                { name: 'Python - GeeksforGeeks', url: 'https://www.geeksforgeeks.org/python-programming-language/' },
                { name: 'Python Crash Course', url: 'https://www.py4e.com/' },
                { name: 'Automate the Boring Stuff', url: 'https://automatetheboringstuff.com/' },
                { name: 'Python for Everybody', url: 'https://www.coursera.org/specializations/python' },
                { name: 'Python NumPy Tutorial', url: 'https://numpy.org/doc/stable/user/quickstart.html' },
                { name: 'Python Pandas Tutorial', url: 'https://pandas.pydata.org/docs/getting_started/' },
                { name: 'Python Matplotlib Tutorial', url: 'https://matplotlib.org/stable/tutorials/' },
                { name: 'Python Seaborn Tutorial', url: 'https://seaborn.pydata.org/tutorial.html' },
                { name: 'Python Scikit-learn Tutorial', url: 'https://scikit-learn.org/stable/tutorial/index.html' },
                { name: 'Python Django Tutorial', url: 'https://docs.djangoproject.com/en/stable/intro/' },
                { name: 'Python Flask Tutorial', url: 'https://flask.palletsprojects.com/en/stable/tutorial/' },
                { name: 'Python Regex Tutorial', url: 'https://www.w3schools.com/python/python_regex.asp' }
            ],
            quizQuestions: [
                { question: 'What is the correct file extension for Python files?', options: ['.py', '.pt', '.pyth', '.p'], correct: 0 },
                { question: 'Which function is used to print output in Python?', options: ['print()', 'echo()', 'console.log()', 'System.out.println()'], correct: 0 },
                { question: 'What is the correct way to create a comment in Python?', options: ['# comment', '// comment', '/* comment */', '-- comment'], correct: 0 },
                { question: 'Which of the following is not a Python data type?', options: ['int', 'float', 'char', 'list'], correct: 2 },
                { question: 'What is the output of print(2**3)?', options: ['6', '8', '9', '5'], correct: 1 },
                { question: 'What is the correct way to import a module in Python?', options: ['import module', 'include module', 'require module', 'using module'], correct: 0 },
                { question: 'What is the output of len([1,2,3])?', options: ['3', '2', '1', '4'], correct: 0 },
                { question: 'What is the correct way to create a function in Python?', options: ['def function():', 'function()', 'create function():', 'new function():'], correct: 0 },
                { question: 'What is the output of type(5)?', options: ['int', 'float', 'str', 'list'], correct: 0 },
                { question: 'What is the correct way to write an if statement in Python?', options: ['if x > 5:', 'if (x > 5)', 'if x > 5 then', 'if x > 5 {'], correct: 0 },
                { question: 'What is a Python list?', options: ['Ordered collection', 'Unordered collection', 'Key-value pair', 'Single value'], correct: 0 },
                { question: 'What is the output of 10 // 3 in Python?', options: ['3', '3.33', '4', '1'], correct: 0 },
                { question: 'What is the correct way to create a dictionary?', options: ['{"key": "value"}', '["key": "value"]', '("key": "value")', '{"key", "value"}'], correct: 0 },
                { question: 'What is a Python tuple?', options: ['Immutable list', 'Mutable list', 'Dictionary', 'Set'], correct: 0 },
                { question: 'What is the output of bool(0) in Python?', options: ['False', 'True', 'None', 'Error'], correct: 0 }
            ]
        },
        {
            id: 'c2',
            title: 'C Programming Masterclass',
            description: 'Master C programming from basics to advanced concepts including pointers and memory management.',
            duration: '35 hours',
            level: 'Beginner',
            rating: 4.8,
            students: 8500,
            category: 'Programming',
            image: '⚡',
            lessons: ['C Basics', 'Functions', 'Pointers', 'Memory Management', 'File I/O', 'Data Structures'],
            resources: [
                { name: 'C Tutorial - W3Schools', url: 'https://www.w3schools.com/c/' },
                { name: 'C Programming - GeeksforGeeks', url: 'https://www.geeksforgeeks.org/c-programming-language/' },
                { name: 'Learn-C.org', url: 'https://www.learn-c.org/' },
                { name: 'C Reference - cppreference', url: 'https://en.cppreference.com/w/c' },
                { name: 'C Programming Examples', url: 'https://www.programiz.com/c-programming/examples' },
                { name: 'C Pointers Tutorial', url: 'https://www.tutorialspoint.com/cprogramming/c_pointers.htm' },
                { name: 'C Memory Management', url: 'https://www.geeksforgeeks.org/dynamic-memory-allocation-in-c/' },
                { name: 'C File I/O', url: 'https://www.w3schools.com/c/c_files.php' },
                { name: 'C Data Structures', url: 'https://www.geeksforgeeks.org/data-structures-in-c/' },
                { name: 'C Functions Tutorial', url: 'https://www.w3schools.com/c/c_functions.php' },
                { name: 'C Arrays Tutorial', url: 'https://www.w3schools.com/c/c_arrays.php' },
                { name: 'C Strings Tutorial', url: 'https://www.w3schools.com/c/c_strings.php' },
                { name: 'C Structures Tutorial', url: 'https://www.w3schools.com/c/c_structs.php' },
                { name: 'C Preprocessor', url: 'https://www.geeksforgeeks.org/preprocessor-directives-in-c/' },
                { name: 'C Standard Library', url: 'https://www.tutorialspoint.com/c_standard_library/index.htm' }
            ],
            quizQuestions: [
                { question: 'What is the size of int in C (typically)?', options: ['2 bytes', '4 bytes', '8 bytes', '1 byte'], correct: 1 },
                { question: 'Which function is used to print in C?', options: ['printf()', 'print()', 'echo()', 'console.log()'], correct: 0 },
                { question: 'What is the correct way to declare a pointer?', options: ['int *ptr', 'int ptr*', '*int ptr', 'ptr int*'], correct: 0 },
                { question: 'Which header file is required for printf()?', options: ['stdio.h', 'stdlib.h', 'string.h', 'math.h'], correct: 0 },
                { question: 'What is the output of 5/2 in C?', options: ['2.5', '2', '3', '2.0'], correct: 1 },
                { question: 'What is the correct way to declare an array in C?', options: ['int arr[10]', 'int arr()', 'arr int[10]', 'int[10] arr'], correct: 0 },
                { question: 'What is the output of sizeof(char) in C?', options: ['1', '2', '4', '8'], correct: 0 },
                { question: 'What is the correct way to include a header file?', options: ['#include <stdio.h>', 'include stdio.h', 'import stdio.h', 'using stdio.h'], correct: 0 },
                { question: 'What is a pointer in C?', options: ['Variable storing memory address', 'Variable storing value', 'Function', 'Array'], correct: 0 },
                { question: 'What is the output of 10 % 3 in C?', options: ['1', '2', '3', '0'], correct: 0 },
                { question: 'What is the correct way to use a pointer?', options: ['*ptr = 5', 'ptr = 5', '&ptr = 5', 'ptr* = 5'], correct: 0 },
                { question: 'What is the output of sizeof(int*) in C?', options: ['4', '8', '2', '1'], correct: 0 },
                { question: 'What is the correct way to open a file in C?', options: ['fopen()', 'open()', 'file_open()', 'open_file()'], correct: 0 },
                { question: 'What is the output of strcmp("hello", "hello")?', options: ['0', '1', '-1', 'Error'], correct: 0 },
                { question: 'What is the correct way to declare a function in C?', options: ['int func()', 'func int()', 'function int()', 'int:func()'], correct: 0 }
            ]
        },
        {
            id: 'c3',
            title: 'Java Programming Complete Guide',
            description: 'Full Java course covering OOP, collections, multithreading, and Spring Framework.',
            duration: '45 hours',
            level: 'Intermediate',
            rating: 4.7,
            students: 7500,
            category: 'Programming',
            image: '☕',
            lessons: ['Java Basics', 'OOP', 'Collections', 'Multithreading', 'JDBC', 'Spring Boot'],
            resources: [
                { name: 'Java Tutorial - W3Schools', url: 'https://www.w3schools.com/java/' },
                { name: 'Java - GeeksforGeeks', url: 'https://www.geeksforgeeks.org/java/' },
                { name: 'Official Java Docs', url: 'https://docs.oracle.com/en/java/' },
                { name: 'Java Programming Examples', url: 'https://www.programiz.com/java-programming/examples' },
                { name: 'Java OOP Tutorial', url: 'https://www.w3schools.com/java/java_oop.asp' },
                { name: 'Java Collections Tutorial', url: 'https://www.w3schools.com/java/java_arraylist.asp' },
                { name: 'Java Multithreading', url: 'https://www.geeksforgeeks.org/multithreading-in-java/' },
                { name: 'Java JDBC Tutorial', url: 'https://www.geeksforgeeks.org/jdbc-tutorial/' },
                { name: 'Spring Boot Tutorial', url: 'https://www.geeksforgeeks.org/introduction-to-spring-boot/' },
                { name: 'Java Exception Handling', url: 'https://www.w3schools.com/java/java_try_catch.asp' },
                { name: 'Java Interfaces', url: 'https://www.w3schools.com/java/java_interface.asp' },
                { name: 'Java Inheritance', url: 'https://www.w3schools.com/java/java_inheritance.asp' },
                { name: 'Java Polymorphism', url: 'https://www.w3schools.com/java/java_polymorphism.asp' },
                { name: 'Java Streams API', url: 'https://www.geeksforgeeks.org/stream-in-java/' },
                { name: 'Java Lambda Expressions', url: 'https://www.w3schools.com/java/java_lambda.asp' }
            ],
            quizQuestions: [
                { question: 'What is the entry point of a Java program?', options: ['main()', 'start()', 'run()', 'init()'], correct: 0 },
                { question: 'Which keyword is used to create a class in Java?', options: ['class', 'interface', 'object', 'new'], correct: 0 },
                { question: 'What is the size of int in Java?', options: ['2 bytes', '4 bytes', '8 bytes', '16 bytes'], correct: 1 },
                { question: 'Which of these is not a Java access modifier?', options: ['public', 'private', 'protected', 'internal'], correct: 3 },
                { question: 'What is the correct way to create an array in Java?', options: ['int[] arr = new int[5]', 'int arr = new int[5]', 'array int[5]', 'int arr[5] = new int[]'], correct: 0 },
                { question: 'What is the correct way to create an object in Java?', options: ['new ClassName()', 'ClassName.new()', 'create ClassName()', 'Class = new ClassName()'], correct: 0 },
                { question: 'What is inheritance in Java?', options: ['Extending a class', 'Creating a new class', 'Deleting a class', 'Copying a class'], correct: 0 },
                { question: 'What is polymorphism in Java?', options: ['Multiple forms', 'Single form', 'No form', 'Fixed form'], correct: 0 },
                { question: 'What is the correct way to handle exceptions in Java?', options: ['try-catch', 'try-finally', 'catch-throw', 'try-throw'], correct: 0 },
                { question: 'What is the correct way to create a thread in Java?', options: ['extends Thread', 'implements Thread', 'extends Runnable', 'implements Runnable'], correct: 0 },
                { question: 'What is the output of System.out.println(10 + 20)?', options: ['30', '1020', 'Error', 'None'], correct: 0 },
                { question: 'What is the correct way to use a for loop in Java?', options: ['for(int i=0; i<10; i++)', 'for i=0 to 10', 'for(int i=0; i<10)', 'for(i=0; i<10; i++)'], correct: 0 },
                { question: 'What is a Java package?', options: ['Group of related classes', 'A single class', 'A method', 'A variable'], correct: 0 },
                { question: 'What is the correct way to import a package?', options: ['import java.util.*', 'include java.util.*', 'using java.util.*', 'require java.util.*'], correct: 0 },
                { question: 'What is the output of "Hello".length()?', options: ['5', '6', '4', 'Error'], correct: 0 }
            ]
        },
        {
            id: 'c4',
            title: 'Full-Stack Web Development',
            description: 'Complete web development with HTML5, CSS3, JavaScript, React, Node.js, and MongoDB.',
            duration: '60 hours',
            level: 'Intermediate',
            rating: 4.8,
            students: 10200,
            category: 'Web Development',
            image: '🌐',
            lessons: ['HTML5', 'CSS3', 'JavaScript', 'React', 'Node.js', 'Express.js', 'MongoDB'],
            resources: [
                { name: 'HTML Tutorial - W3Schools', url: 'https://www.w3schools.com/html/' },
                { name: 'CSS Tutorial - W3Schools', url: 'https://www.w3schools.com/css/' },
                { name: 'JavaScript Tutorial - W3Schools', url: 'https://www.w3schools.com/js/' },
                { name: 'React Tutorial - W3Schools', url: 'https://www.w3schools.com/react/' },
                { name: 'Node.js Tutorial - W3Schools', url: 'https://www.w3schools.com/nodejs/' },
                { name: 'MongoDB Tutorial - W3Schools', url: 'https://www.w3schools.com/mongodb/' },
                { name: 'React Official Docs', url: 'https://react.dev/' },
                { name: 'Node.js Official Docs', url: 'https://nodejs.org/en/docs/' },
                { name: 'Express.js Tutorial', url: 'https://www.geeksforgeeks.org/express-js/' },
                { name: 'HTML5 - GeeksforGeeks', url: 'https://www.geeksforgeeks.org/html5-introduction/' },
                { name: 'CSS3 - GeeksforGeeks', url: 'https://www.geeksforgeeks.org/css3-introduction/' },
                { name: 'JavaScript - GeeksforGeeks', url: 'https://www.geeksforgeeks.org/javascript/' },
                { name: 'React - GeeksforGeeks', url: 'https://www.geeksforgeeks.org/react-js/' },
                { name: 'Node.js - GeeksforGeeks', url: 'https://www.geeksforgeeks.org/nodejs/' },
                { name: 'MongoDB - GeeksforGeeks', url: 'https://www.geeksforgeeks.org/mongodb-and-python/' }
            ],
            quizQuestions: [
                { question: 'What does HTML stand for?', options: ['Hyper Text Markup Language', 'High Tech Modern Language', 'Hyper Transfer Markup Language', 'Home Tool Markup Language'], correct: 0 },
                { question: 'Which tag is used for the largest heading?', options: ['<h1>', '<h2>', '<h3>', '<h4>'], correct: 0 },
                { question: 'What does CSS stand for?', options: ['Cascading Style Sheets', 'Creative Style Sheets', 'Computer Style Sheets', 'Colorful Style Sheets'], correct: 0 },
                { question: 'Which method is used to add a class in JavaScript?', options: ['classList.add()', 'addClass()', 'setClass()', 'add()'], correct: 0 },
                { question: 'What is React?', options: ['JavaScript library', 'Programming language', 'Database', 'Server'], correct: 0 },
                { question: 'What is Node.js?', options: ['JavaScript runtime', 'Programming language', 'Database', 'Web server'], correct: 0 },
                { question: 'What is MongoDB?', options: ['NoSQL database', 'SQL database', 'Web server', 'JavaScript framework'], correct: 0 },
                { question: 'What is Express.js?', options: ['Web framework for Node.js', 'Programming language', 'Database', 'JavaScript library'], correct: 0 },
                { question: 'What is the correct way to create a variable in JavaScript?', options: ['let x = 5', 'var x = 5', 'const x = 5', 'All of the above'], correct: 3 },
                { question: 'What is the correct way to write a function in JavaScript?', options: ['function myFunction() {}', 'def myFunction() {}', 'myFunction() {}', 'func myFunction() {}'], correct: 0 },
                { question: 'What is the DOM?', options: ['Document Object Model', 'Data Object Model', 'Document Oriented Model', 'Data Oriented Model'], correct: 0 },
                { question: 'What is the correct way to select an element by ID?', options: ['document.getElementById()', 'document.querySelector()', 'document.getElementsByClass()', 'document.select()'], correct: 0 },
                { question: 'What is the correct way to add an event listener?', options: ['element.addEventListener()', 'element.on()', 'element.addEvent()', 'element.listen()'], correct: 0 },
                { question: 'What is the output of console.log(2 + 2)?', options: ['4', '22', 'Error', 'None'], correct: 0 },
                { question: 'What is the correct way to write a comment in CSS?', options: ['/* comment */', '// comment', '# comment', '<!-- comment -->'], correct: 0 }
            ]
        },
        {
            id: 'c5',
            title: 'Artificial Intelligence & Machine Learning',
            description: 'Learn core concepts of AI, machine learning, deep learning, and neural networks.',
            duration: '12 hours',
            level: 'Beginner',
            rating: 4.8,
            students: 6500,
            category: 'AI & Machine Learning',
            image: '🤖',
            lessons: ['AI Intro', 'Machine Learning', 'Neural Networks', 'Deep Learning', 'NLP', 'Computer Vision'],
            resources: [
                { name: 'AI Intro - W3Schools', url: 'https://www.w3schools.com/ai/ai_intro.asp' },
                { name: 'Machine Learning - W3Schools', url: 'https://www.w3schools.com/ai/ai_machine_learning.asp' },
                { name: 'Neural Networks - W3Schools', url: 'https://www.w3schools.com/ai/ai_neural_networks.asp' },
                { name: 'Deep Learning - W3Schools', url: 'https://www.w3schools.com/ai/ai_deep_learning.asp' },
                { name: 'AI - GeeksforGeeks', url: 'https://www.geeksforgeeks.org/artificial-intelligence-an-introduction/' },
                { name: 'Machine Learning - GeeksforGeeks', url: 'https://www.geeksforgeeks.org/machine-learning/' },
                { name: 'Deep Learning - GeeksforGeeks', url: 'https://www.geeksforgeeks.org/deep-learning/' },
                { name: 'Google AI', url: 'https://ai.google/' },
                { name: 'OpenAI', url: 'https://openai.com/' },
                { name: 'NLP Tutorial - GeeksforGeeks', url: 'https://www.geeksforgeeks.org/natural-language-processing/' },
                { name: 'Computer Vision - GeeksforGeeks', url: 'https://www.geeksforgeeks.org/computer-vision/' },
                { name: 'TensorFlow Tutorial', url: 'https://www.tensorflow.org/tutorials' },
                { name: 'PyTorch Tutorial', url: 'https://pytorch.org/tutorials/' },
                { name: 'Scikit-learn Tutorial', url: 'https://scikit-learn.org/stable/tutorial/index.html' },
                { name: 'AI Ethics - W3Schools', url: 'https://www.w3schools.com/ai/ai_ethics.asp' }
            ],
            quizQuestions: [
                { question: 'What is AI?', options: ['Artificial Intelligence', 'Automated Intelligence', 'Advanced Integration', 'Algorithmic Input'], correct: 0 },
                { question: 'What is machine learning?', options: ['Learning from data', 'Learning from books', 'Learning from teachers', 'Learning from videos'], correct: 0 },
                { question: 'What is deep learning?', options: ['Neural networks with many layers', 'Deep reading', 'Deep research', 'Deep programming'], correct: 0 },
                { question: 'Which is not a type of AI?', options: ['Weak AI', 'Strong AI', 'Super AI', 'Medium AI'], correct: 3 },
                { question: 'What is a neural network?', options: ['Brain-inspired computing', 'Network of computers', 'Social network', 'Server network'], correct: 0 },
                { question: 'What is supervised learning?', options: ['Learning with labeled data', 'Learning without labels', 'Learning with rewards', 'Learning from videos'], correct: 0 },
                { question: 'What is unsupervised learning?', options: ['Learning without labels', 'Learning with labels', 'Learning with rewards', 'Learning from videos'], correct: 0 },
                { question: 'What is reinforcement learning?', options: ['Learning by rewards', 'Learning by watching', 'Learning by reading', 'Learning by listening'], correct: 0 },
                { question: 'What is overfitting?', options: ['Model memorizes data', 'Model is too simple', 'Model is perfect', 'Model is fast'], correct: 0 },
                { question: 'What is the output of linear regression?', options: ['Continuous value', 'Category', 'Class', 'Probability'], correct: 0 },
                { question: 'What is a neural network layer?', options: ['Set of neurons', 'Set of data', 'Set of outputs', 'Set of inputs'], correct: 0 },
                { question: 'What is the activation function?', options: ['Function in neural network', 'Function in programming', 'Function in math', 'Function in physics'], correct: 0 },
                { question: 'What is NLP?', options: ['Natural Language Processing', 'Neural Language Processing', 'Natural Learning Process', 'Neural Learning Program'], correct: 0 },
                { question: 'What is Computer Vision?', options: ['AI for images/videos', 'AI for text', 'AI for audio', 'AI for numbers'], correct: 0 },
                { question: 'What is a chatbot?', options: ['AI conversation system', 'Programming language', 'Database', 'Web framework'], correct: 0 }
            ]
        },
        {
            id: 'c6',
            title: 'Data Science Bootcamp',
            description: 'Become a data scientist with statistics, data cleaning, EDA, machine learning, and big data.',
            duration: '30 hours',
            level: 'Intermediate',
            rating: 4.8,
            students: 4500,
            category: 'Data Science',
            image: '📊',
            lessons: ['Statistics', 'Data Cleaning', 'EDA', 'Machine Learning', 'Big Data', 'Data Visualization'],
            resources: [
                { name: 'Data Science - W3Schools', url: 'https://www.w3schools.com/datascience/' },
                { name: 'Statistics - W3Schools', url: 'https://www.w3schools.com/statistics/' },
                { name: 'Data Science - GeeksforGeeks', url: 'https://www.geeksforgeeks.org/data-science/' },
                { name: 'Kaggle', url: 'https://www.kaggle.com/' },
                { name: 'DataCamp', url: 'https://www.datacamp.com/' },
                { name: 'Data Cleaning - GeeksforGeeks', url: 'https://www.geeksforgeeks.org/data-cleaning-in-data-science/' },
                { name: 'EDA - GeeksforGeeks', url: 'https://www.geeksforgeeks.org/exploratory-data-analysis/' },
                { name: 'Big Data - GeeksforGeeks', url: 'https://www.geeksforgeeks.org/big-data-introduction/' },
                { name: 'Data Visualization - GeeksforGeeks', url: 'https://www.geeksforgeeks.org/data-visualization/' },
                { name: 'Python for Data Science', url: 'https://www.w3schools.com/python/numpy_intro.asp' },
                { name: 'Pandas Tutorial', url: 'https://www.w3schools.com/python/pandas_intro.asp' },
                { name: 'Matplotlib Tutorial', url: 'https://www.w3schools.com/python/matplotlib_intro.asp' },
                { name: 'Seaborn Tutorial', url: 'https://seaborn.pydata.org/tutorial.html' },
                { name: 'Scikit-learn for DS', url: 'https://scikit-learn.org/stable/tutorial/index.html' },
                { name: 'Data Science Projects', url: 'https://www.geeksforgeeks.org/data-science-projects/' }
            ],
            quizQuestions: [
                { question: 'What is data science?', options: ['Extracting insights from data', 'Writing code', 'Making websites', 'Designing apps'], correct: 0 },
                { question: 'What is EDA?', options: ['Exploratory Data Analysis', 'Easy Data Access', 'Electronic Data Archive', 'Effective Data Analysis'], correct: 0 },
                { question: 'Which library is used for data manipulation?', options: ['Pandas', 'NumPy', 'Matplotlib', 'Scikit-learn'], correct: 0 },
                { question: 'What is data cleaning?', options: ['Removing errors in data', 'Removing duplicates', 'Handling missing values', 'All of the above'], correct: 3 },
                { question: 'What is big data?', options: ['Large datasets', 'Small datasets', 'Medium datasets', 'Any dataset'], correct: 0 },
                { question: 'What is data visualization?', options: ['Creating charts and graphs', 'Writing code', 'Building apps', 'Testing software'], correct: 0 },
                { question: 'What is machine learning in data science?', options: ['Learning from data', 'Learning from books', 'Learning from teachers', 'Learning from videos'], correct: 0 },
                { question: 'What is a dataset?', options: ['Collection of data', 'Collection of code', 'Collection of apps', 'Collection of websites'], correct: 0 },
                { question: 'What is a feature in data science?', options: ['Attribute of data', 'Function in code', 'Database table', 'Web page'], correct: 0 },
                { question: 'What is model evaluation?', options: ['Testing model performance', 'Training model', 'Saving model', 'Deploying model'], correct: 0 },
                { question: 'What is correlation?', options: ['Relationship between variables', 'Same value', 'Different value', 'No relationship'], correct: 0 },
                { question: 'What is a histogram?', options: ['Bar chart for distribution', 'Line chart', 'Pie chart', 'Scatter plot'], correct: 0 },
                { question: 'What is a scatter plot?', options: ['Points on axes', 'Bars', 'Slices', 'Lines'], correct: 0 },
                { question: 'What is mean?', options: ['Average', 'Middle value', 'Most frequent value', 'Range'], correct: 0 },
                { question: 'What is standard deviation?', options: ['Spread of data', 'Average', 'Middle value', 'Most frequent value'], correct: 0 }
            ]
        },
        {
            id: 'c7',
            title: 'Data Structures & Algorithms',
            description: 'Complete coverage of arrays, linked lists, trees, graphs, hash tables, and advanced algorithms.',
            duration: '50 hours',
            level: 'Intermediate',
            rating: 4.9,
            students: 9200,
            category: 'Computer Science',
            image: '📊',
            lessons: ['Arrays', 'Linked Lists', 'Stacks', 'Queues', 'Trees', 'Graphs', 'Hash Tables', 'Sorting', 'Searching'],
            resources: [
                { name: 'DSA - W3Schools', url: 'https://www.w3schools.com/dsa/' },
                { name: 'DSA - GeeksforGeeks', url: 'https://www.geeksforgeeks.org/data-structures/' },
                { name: 'Algorithms - GeeksforGeeks', url: 'https://www.geeksforgeeks.org/fundamentals-of-algorithms/' },
                { name: 'LeetCode', url: 'https://leetcode.com/' },
                { name: 'HackerRank', url: 'https://www.hackerrank.com/' },
                { name: 'Array Tutorial', url: 'https://www.w3schools.com/dsa/dsa_arrays.php' },
                { name: 'Linked List Tutorial', url: 'https://www.w3schools.com/dsa/dsa_linkedlists.php' },
                { name: 'Stack Tutorial', url: 'https://www.w3schools.com/dsa/dsa_stacks.php' },
                { name: 'Queue Tutorial', url: 'https://www.w3schools.com/dsa/dsa_queues.php' },
                { name: 'Tree Tutorial', url: 'https://www.w3schools.com/dsa/dsa_trees.php' },
                { name: 'Graph Tutorial', url: 'https://www.w3schools.com/dsa/dsa_graphs.php' },
                { name: 'Hash Table Tutorial', url: 'https://www.w3schools.com/dsa/dsa_hash_maps.php' },
                { name: 'Sorting Algorithms', url: 'https://www.geeksforgeeks.org/sorting-algorithms/' },
                { name: 'Searching Algorithms', url: 'https://www.geeksforgeeks.org/searching-algorithms/' },
                { name: 'Dynamic Programming', url: 'https://www.geeksforgeeks.org/dynamic-programming/' }
            ],
            quizQuestions: [
                { question: 'What is the time complexity of binary search?', options: ['O(n)', 'O(log n)', 'O(n^2)', 'O(1)'], correct: 1 },
                { question: 'What data structure uses LIFO?', options: ['Queue', 'Stack', 'Array', 'Tree'], correct: 1 },
                { question: 'What is the time complexity of bubble sort?', options: ['O(n)', 'O(n^2)', 'O(log n)', 'O(n log n)'], correct: 1 },
                { question: 'Which data structure is used for BFS?', options: ['Stack', 'Queue', 'Tree', 'Array'], correct: 1 },
                { question: 'What is the time complexity of accessing an element in an array?', options: ['O(1)', 'O(n)', 'O(log n)', 'O(n^2)'], correct: 0 },
                { question: 'What is the time complexity of merge sort?', options: ['O(n log n)', 'O(n^2)', 'O(n)', 'O(log n)'], correct: 0 },
                { question: 'What is the time complexity of quick sort?', options: ['O(n log n)', 'O(n^2)', 'O(n)', 'O(log n)'], correct: 0 },
                { question: 'What is the time complexity of linear search?', options: ['O(n)', 'O(log n)', 'O(1)', 'O(n^2)'], correct: 0 },
                { question: 'What is the time complexity of insertion sort?', options: ['O(n^2)', 'O(n)', 'O(log n)', 'O(n log n)'], correct: 0 },
                { question: 'What is the time complexity of selection sort?', options: ['O(n^2)', 'O(n)', 'O(log n)', 'O(n log n)'], correct: 0 },
                { question: 'What is a linked list?', options: ['Sequence of nodes', 'Array', 'Stack', 'Queue'], correct: 0 },
                { question: 'What is a tree?', options: ['Hierarchical structure', 'Linear structure', 'Graph', 'Array'], correct: 0 },
                { question: 'What is a graph?', options: ['Nodes and edges', 'Array', 'Tree', 'Stack'], correct: 0 },
                { question: 'What is a hash table?', options: ['Key-value pairs', 'Array', 'Tree', 'Stack'], correct: 0 },
                { question: 'What is the time complexity of hash table lookup?', options: ['O(1)', 'O(n)', 'O(log n)', 'O(n^2)'], correct: 0 }
            ]
        },
        {
            id: 'c8',
            title: 'Cyber Security Fundamentals',
            description: 'Essential cybersecurity concepts, threat detection, cryptography, and ethical hacking.',
            duration: '30 hours',
            level: 'Intermediate',
            rating: 4.7,
            students: 5800,
            category: 'Computer Science',
            image: '🔒',
            lessons: ['Security Basics', 'Cryptography', 'Network Security', 'Threat Detection', 'Ethical Hacking'],
            resources: [
                { name: 'Cybersecurity - W3Schools', url: 'https://www.w3schools.com/cybersecurity/' },
                { name: 'Cyber Security - GeeksforGeeks', url: 'https://www.geeksforgeeks.org/cyber-security/' },
                { name: 'Cryptography - GeeksforGeeks', url: 'https://www.geeksforgeeks.org/cryptography-introduction/' },
                { name: 'Network Security - GeeksforGeeks', url: 'https://www.geeksforgeeks.org/network-security/' },
                { name: 'Ethical Hacking - GeeksforGeeks', url: 'https://www.geeksforgeeks.org/ethical-hacking/' },
                { name: 'Cybersecurity Basics - W3Schools', url: 'https://www.w3schools.com/cybersecurity/cybersecurity_basics.php' },
                { name: 'Cybersecurity Threats - GeeksforGeeks', url: 'https://www.geeksforgeeks.org/types-of-cyber-security-threats/' },
                { name: 'Firewall Tutorial', url: 'https://www.geeksforgeeks.org/introduction-of-firewall-in-computer-network/' },
                { name: 'Malware Analysis', url: 'https://www.geeksforgeeks.org/malware-analysis/' },
                { name: 'Security Best Practices', url: 'https://www.w3schools.com/cybersecurity/cybersecurity_best_practices.php' }
            ],
            quizQuestions: [
                { question: 'What is cyber security?', options: ['Protecting systems from attacks', 'Building systems', 'Designing systems', 'Testing systems'], correct: 0 },
                { question: 'What is cryptography?', options: ['Encryption techniques', 'Decryption techniques', 'Security policies', 'Security tools'], correct: 0 },
                { question: 'What is ethical hacking?', options: ['Authorized hacking', 'Unauthorized hacking', 'Cyber attacks', 'Security breaches'], correct: 0 },
                { question: 'What is a firewall?', options: ['Network security device', 'Programming tool', 'Database tool', 'Testing tool'], correct: 0 },
                { question: 'What is a virus?', options: ['Malicious code', 'Security tool', 'Programming language', 'Database'], correct: 0 },
                { question: 'What is malware?', options: ['Malicious software', 'Security software', 'Programming language', 'Database'], correct: 0 },
                { question: 'What is a hacker?', options: ['Security expert', 'Programming expert', 'Database expert', 'Network expert'], correct: 0 },
                { question: 'What is a data breach?', options: ['Data leak', 'Data storage', 'Data processing', 'Data backup'], correct: 0 },
                { question: 'What is encryption?', options: ['Scrambling data', 'Organizing data', 'Deleting data', 'Copying data'], correct: 0 },
                { question: 'What is authentication?', options: ['Verifying identity', 'Scrambling data', 'Deleting data', 'Copying data'], correct: 0 },
                { question: 'What is phishing?', options: ['Fake emails/websites', 'Programming', 'Database', 'Network'], correct: 0 },
                { question: 'What is ransomware?', options: ['Malware locking data', 'Security software', 'Programming language', 'Database'], correct: 0 },
                { question: 'What is DDoS?', options: ['Distributed Denial of Service', 'Data Denial of Service', 'Distributed Data Service', 'Direct Denial Service'], correct: 0 },
                { question: 'What is social engineering?', options: ['Manipulating people', 'Programming', 'Database', 'Network'], correct: 0 },
                { question: 'What is penetration testing?', options: ['Authorized testing', 'Unauthorized hacking', 'Cyber attack', 'Security breach'], correct: 0 }
            ]
        },
        {
            id: 'c9',
            title: 'Cloud Computing with AWS',
            description: 'Master cloud computing concepts and AWS services for scalable applications.',
            duration: '18 hours',
            level: 'Intermediate',
            rating: 4.5,
            students: 3800,
            category: 'Cloud Computing',
            image: '☁️',
            lessons: ['Cloud Basics', 'AWS Services', 'EC2', 'S3', 'Lambda', 'Cloud Security'],
            resources: [
                { name: 'Cloud - W3Schools', url: 'https://www.w3schools.com/cloud/' },
                { name: 'Cloud Computing - GeeksforGeeks', url: 'https://www.geeksforgeeks.org/cloud-computing/' },
                { name: 'AWS Tutorial - W3Schools', url: 'https://www.w3schools.com/aws/' },
                { name: 'AWS EC2 Tutorial', url: 'https://docs.aws.amazon.com/ec2/' },
                { name: 'AWS S3 Tutorial', url: 'https://docs.aws.amazon.com/s3/' },
                { name: 'AWS Lambda Tutorial', url: 'https://docs.aws.amazon.com/lambda/' },
                { name: 'AWS IAM Tutorial', url: 'https://docs.aws.amazon.com/iam/' },
                { name: 'Cloud Security - GeeksforGeeks', url: 'https://www.geeksforgeeks.org/cloud-security/' },
                { name: 'AWS RDS Tutorial', url: 'https://docs.aws.amazon.com/rds/' },
                { name: 'AWS VPC Tutorial', url: 'https://docs.aws.amazon.com/vpc/' }
            ],
            quizQuestions: [
                { question: 'What is cloud computing?', options: ['On-demand services', 'On-premise services', 'Hybrid services', 'No services'], correct: 0 },
                { question: 'What is AWS?', options: ['Amazon Web Services', 'Amazon Work Services', 'Amazon Web System', 'Amazon Work System'], correct: 0 },
                { question: 'What is EC2?', options: ['Compute service', 'Storage service', 'Database service', 'Network service'], correct: 0 },
                { question: 'What is S3?', options: ['Storage service', 'Compute service', 'Database service', 'Network service'], correct: 0 },
                { question: 'What is cloud security?', options: ['Protecting cloud data', 'Building cloud apps', 'Testing cloud apps', 'Deploying cloud apps'], correct: 0 },
                { question: 'What is AWS Lambda?', options: ['Serverless compute', 'Server compute', 'Storage', 'Database'], correct: 0 },
                { question: 'What is AWS RDS?', options: ['Database service', 'Compute service', 'Storage service', 'Network service'], correct: 0 },
                { question: 'What is AWS VPC?', options: ['Virtual Private Cloud', 'Virtual Public Cloud', 'Virtual Private Compute', 'Virtual Public Compute'], correct: 0 },
                { question: 'What is AWS IAM?', options: ['Identity and Access Management', 'Integrated Access Management', 'Identity and Account Management', 'Integrated Account Management'], correct: 0 },
                { question: 'What is cloud storage?', options: ['Storing data in cloud', 'Storing data locally', 'Storing data on servers', 'Storing data on devices'], correct: 0 },
                { question: 'What is serverless computing?', options: ['No servers to manage', 'No code to write', 'No data to store', 'No network to connect'], correct: 0 },
                { question: 'What is AWS Elastic Beanstalk?', options: ['Deployment service', 'Storage service', 'Database service', 'Network service'], correct: 0 },
                { question: 'What is cloud scalability?', options: ['Growing with demand', 'Staying fixed', 'Shrinking', 'No changes'], correct: 0 },
                { question: 'What is cloud availability?', options: ['Always accessible', 'Sometimes accessible', 'Rarely accessible', 'Never accessible'], correct: 0 },
                { question: 'What is cloud backup?', options: ['Backing up to cloud', 'Backing up locally', 'Backing up on servers', 'Backing up on devices'], correct: 0 }
            ]
        },
        {
            id: 'c10',
            title: 'Software Engineering & Project Management',
            description: 'SDLC, Agile methodologies, design patterns, testing, and project management.',
            duration: '35 hours',
            level: 'Intermediate',
            rating: 4.6,
            students: 4900,
            category: 'Computer Science',
            image: '📋',
            lessons: ['SDLC', 'Agile', 'Design Patterns', 'Testing', 'Project Management'],
            resources: [
                { name: 'Software Engineering - GeeksforGeeks', url: 'https://www.geeksforgeeks.org/software-engineering/' },
                { name: 'SDLC - GeeksforGeeks', url: 'https://www.geeksforgeeks.org/software-development-life-cycle-sdlc/' },
                { name: 'Agile - GeeksforGeeks', url: 'https://www.geeksforgeeks.org/agile-software-development/' },
                { name: 'Scrum - GeeksforGeeks', url: 'https://www.geeksforgeeks.org/scrum-software-development/' },
                { name: 'Design Patterns - GeeksforGeeks', url: 'https://www.geeksforgeeks.org/software-design-patterns/' },
                { name: 'Software Testing - GeeksforGeeks', url: 'https://www.geeksforgeeks.org/software-testing/' },
                { name: 'Project Management - GeeksforGeeks', url: 'https://www.geeksforgeeks.org/project-management/' },
                { name: 'Waterfall Model - GeeksforGeeks', url: 'https://www.geeksforgeeks.org/waterfall-model/' },
                { name: 'DevOps - GeeksforGeeks', url: 'https://www.geeksforgeeks.org/devops/' },
                { name: 'CI/CD - GeeksforGeeks', url: 'https://www.geeksforgeeks.org/ci-cd-pipeline/' }
            ],
            quizQuestions: [
                { question: 'What is SDLC?', options: ['Software Development Life Cycle', 'System Development Life Cycle', 'Software Design Life Cycle', 'System Design Life Cycle'], correct: 0 },
                { question: 'What is Agile?', options: ['Software methodology', 'Programming language', 'Database', 'Testing tool'], correct: 0 },
                { question: 'What is Scrum?', options: ['Agile framework', 'Programming language', 'Database', 'Testing tool'], correct: 0 },
                { question: 'What is software testing?', options: ['Finding bugs', 'Writing code', 'Designing app', 'Deploying app'], correct: 0 },
                { question: 'What is project management?', options: ['Managing projects', 'Writing code', 'Designing apps', 'Testing apps'], correct: 0 },
                { question: 'What is a software requirement?', options: ['Need for software', 'Programming language', 'Database', 'Testing tool'], correct: 0 },
                { question: 'What is a design pattern?', options: ['Reusable solution', 'Programming language', 'Database', 'Testing tool'], correct: 0 },
                { question: 'What is a software bug?', options: ['Error in software', 'Feature in software', 'Design pattern', 'Testing tool'], correct: 0 },
                { question: 'What is a software version?', options: ['Release number', 'Programming language', 'Database', 'Testing tool'], correct: 0 },
                { question: 'What is software documentation?', options: ['Written description', 'Code', 'Database', 'Testing tool'], correct: 0 },
                { question: 'What is SDLC waterfall model?', options: ['Sequential phases', 'Iterative phases', 'Random phases', 'No phases'], correct: 0 },
                { question: 'What is unit testing?', options: ['Testing individual components', 'Testing whole system', 'Testing user interface', 'Testing database'], correct: 0 },
                { question: 'What is integration testing?', options: ['Testing combined modules', 'Testing individual components', 'Testing user interface', 'Testing database'], correct: 0 },
                { question: 'What is user acceptance testing?', options: ['Testing by end users', 'Testing by developers', 'Testing by testers', 'Testing by managers'], correct: 0 },
                { question: 'What is a sprint in Agile?', options: ['Time-boxed period', 'Programming language', 'Database', 'Testing tool'], correct: 0 }
            ]
        },
        {
            id: 'c11',
            title: 'Quantitative Aptitude for Placements',
            description: 'Master numerical ability, quantitative reasoning, and problem-solving for competitive exams.',
            duration: '30 hours',
            level: 'Beginner',
            rating: 4.7,
            students: 11000,
            category: 'Job Preparation',
            image: '🧮',
            lessons: ['Number Systems', 'Percentages', 'Profit & Loss', 'Time & Work', 'Speed & Distance', 'Data Interpretation'],
            resources: [
                { name: 'Aptitude - GeeksforGeeks', url: 'https://www.geeksforgeeks.org/quantitative-aptitude/' },
                { name: 'Number System - GeeksforGeeks', url: 'https://www.geeksforgeeks.org/number-system/' },
                { name: 'Percentages - GeeksforGeeks', url: 'https://www.geeksforgeeks.org/percentage/' },
                { name: 'Profit & Loss - GeeksforGeeks', url: 'https://www.geeksforgeeks.org/profit-and-loss/' },
                { name: 'Time & Work - GeeksforGeeks', url: 'https://www.geeksforgeeks.org/time-and-work/' },
                { name: 'Speed & Distance - GeeksforGeeks', url: 'https://www.geeksforgeeks.org/speed-distance-and-time/' },
                { name: 'Data Interpretation - GeeksforGeeks', url: 'https://www.geeksforgeeks.org/data-interpretation/' },
                { name: 'Simple Interest - GeeksforGeeks', url: 'https://www.geeksforgeeks.org/simple-interest/' },
                { name: 'Compound Interest - GeeksforGeeks', url: 'https://www.geeksforgeeks.org/compound-interest/' },
                { name: 'Averages - GeeksforGeeks', url: 'https://www.geeksforgeeks.org/average/' }
            ],
            quizQuestions: [
                { question: 'What is 15% of 200?', options: ['30', '15', '20', '25'], correct: 0 },
                { question: 'What is the profit if CP=100 and SP=120?', options: ['20%', '15%', '10%', '25%'], correct: 0 },
                { question: 'What is 2^5?', options: ['32', '16', '8', '64'], correct: 0 },
                { question: 'What is the average of 10, 20, 30?', options: ['20', '15', '25', '30'], correct: 0 },
                { question: 'What is the square of 12?', options: ['144', '121', '169', '196'], correct: 0 },
                { question: 'What is 10% of 500?', options: ['50', '5', '100', '25'], correct: 0 },
                { question: 'What is 25% of 200?', options: ['50', '25', '75', '100'], correct: 0 },
                { question: 'What is 2^10?', options: ['1024', '512', '256', '128'], correct: 0 },
                { question: 'What is the square root of 144?', options: ['12', '14', '16', '18'], correct: 0 },
                { question: 'What is the cube of 3?', options: ['27', '9', '81', '36'], correct: 0 },
                { question: 'What is the LCM of 2 and 3?', options: ['6', '2', '3', '1'], correct: 0 },
                { question: 'What is the HCF of 12 and 18?', options: ['6', '12', '18', '3'], correct: 0 },
                { question: 'What is the ratio of 2 to 4?', options: ['1:2', '2:1', '4:2', '1:4'], correct: 0 },
                { question: 'What is the percentage of 25 out of 100?', options: ['25%', '50%', '75%', '100%'], correct: 0 },
                { question: 'What is 3/4 in percentage?', options: ['75%', '50%', '25%', '100%'], correct: 0 }
            ]
        },
        {
            id: 'c12',
            title: 'Logical Reasoning & Analytical Skills',
            description: 'Develop logical thinking, analytical reasoning, and problem-solving skills for exams and interviews.',
            duration: '25 hours',
            level: 'Beginner',
            rating: 4.6,
            students: 8200,
            category: 'Job Preparation',
            image: '🧩',
            lessons: ['Logical Puzzles', 'Blood Relations', 'Coding-Decoding', 'Syllogism', 'Critical Reasoning'],
            resources: [
                { name: 'Reasoning - GeeksforGeeks', url: 'https://www.geeksforgeeks.org/reasoning-ability/' },
                { name: 'Blood Relations - GeeksforGeeks', url: 'https://www.geeksforgeeks.org/blood-relations/' },
                { name: 'Syllogism - GeeksforGeeks', url: 'https://www.geeksforgeeks.org/syllogism/' },
                { name: 'Coding-Decoding - GeeksforGeeks', url: 'https://www.geeksforgeeks.org/coding-decoding/' },
                { name: 'Logical Puzzles - GeeksforGeeks', url: 'https://www.geeksforgeeks.org/logical-puzzles/' },
                { name: 'Critical Reasoning - GeeksforGeeks', url: 'https://www.geeksforgeeks.org/critical-reasoning/' },
                { name: 'Data Sufficiency - GeeksforGeeks', url: 'https://www.geeksforgeeks.org/data-sufficiency/' },
                { name: 'Verbal Reasoning - GeeksforGeeks', url: 'https://www.geeksforgeeks.org/verbal-reasoning/' },
                { name: 'Number Series - GeeksforGeeks', url: 'https://www.geeksforgeeks.org/number-series/' },
                { name: 'Analogy - GeeksforGeeks', url: 'https://www.geeksforgeeks.org/analogy/' }
            ],
            quizQuestions: [
                { question: 'What is a syllogism?', options: ['Logical argument', 'Mathematical proof', 'Scientific method', 'Statistical analysis'], correct: 0 },
                { question: 'What is coding-decoding?', options: ['Secret message technique', 'Programming language', 'Database design', 'Network protocol'], correct: 0 },
                { question: 'What is a logical puzzle?', options: ['Problem-solving exercise', 'Programming challenge', 'Scientific experiment', 'Mathematical equation'], correct: 0 },
                { question: 'What is blood relations?', options: ['Family relationships', 'Blood groups', 'Medical science', 'Social science'], correct: 0 },
                { question: 'What is critical reasoning?', options: ['Analyzing arguments', 'Solving puzzles', 'Programming', 'Testing'], correct: 0 },
                { question: 'What is a statement?', options: ['Assertion', 'Question', 'Command', 'Exclamation'], correct: 0 },
                { question: 'What is an argument?', options: ['Reasoning with premises', 'Statement', 'Question', 'Command'], correct: 0 },
                { question: 'What is an assumption?', options: ['Undeclared belief', 'Declared belief', 'Argument', 'Statement'], correct: 0 },
                { question: 'What is a conclusion?', options: ['Final inference', 'Premise', 'Argument', 'Statement'], correct: 0 },
                { question: 'What is a premise?', options: ['Supporting statement', 'Conclusion', 'Argument', 'Question'], correct: 0 },
                { question: 'What is a fallacy?', options: ['Flawed reasoning', 'Sound reasoning', 'Argument', 'Statement'], correct: 0 },
                { question: 'What is deductive reasoning?', options: ['General to specific', 'Specific to general', 'Analogical', 'Causal'], correct: 0 },
                { question: 'What is inductive reasoning?', options: ['Specific to general', 'General to specific', 'Analogical', 'Causal'], correct: 0 },
                { question: 'What is analogical reasoning?', options: ['Comparing similarities', 'General to specific', 'Specific to general', 'Causal'], correct: 0 },
                { question: 'What is causal reasoning?', options: ['Cause and effect', 'Comparing similarities', 'General to specific', 'Specific to general'], correct: 0 }
            ]
        }
    ];
    saveDB();
}

// ==================== AUTHENTICATION ====================
app.post('/api/auth/register', async (req, res) => {
    try {
        const { name, email, password, theme = 'default', avatar = 0 } = req.body;
        if (DB.users.find(u => u.email === email)) {
            return res.status(400).json({ error: 'User already exists' });
        }
        const hashed = await bcrypt.hash(password, 10);
        const user = {
            id: uuidv4(),
            name,
            email,
            password: hashed,
            points: 0,
            streak: 0,
            theme: theme,
            avatar: avatar,
            joinDate: new Date().toISOString()
        };
        DB.users.push(user);
        saveDB();
        const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET || 'secret123', { expiresIn: '7d' });
        res.json({
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                points: user.points,
                streak: user.streak,
                theme: user.theme,
                avatar: user.avatar,
                league: getLeague(user.points)
            }
        });
    } catch (e) {
        res.status(500).json({ error: 'Registration failed' });
    }
});

app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = DB.users.find(u => u.email === email);
        if (!user) return res.status(401).json({ error: 'Invalid credentials' });
        const valid = await bcrypt.compare(password, user.password);
        if (!valid) return res.status(401).json({ error: 'Invalid credentials' });
        const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET || 'secret123', { expiresIn: '7d' });
        res.json({
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                points: user.points || 0,
                streak: user.streak || 0,
                theme: user.theme || 'default',
                avatar: user.avatar || 0,
                league: getLeague(user.points || 0)
            }
        });
    } catch (e) {
        res.status(500).json({ error: 'Login failed' });
    }
});

function verifyToken(req, res, next) {
    const token = req.headers.authorization;
    if (!token) return res.status(401).json({ error: 'No token' });
    try {
        req.userId = jwt.verify(token.split(' ')[1], process.env.JWT_SECRET || 'secret123').id;
        next();
    } catch (e) {
        res.status(403).json({ error: 'Invalid token' });
    }
}

// ==================== USER PROFILE ====================
app.get('/api/user/profile', verifyToken, (req, res) => {
    const user = DB.users.find(u => u.id === req.userId);
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({
        id: user.id,
        name: user.name,
        email: user.email,
        points: user.points || 0,
        streak: user.streak || 0,
        theme: user.theme || 'default',
        avatar: user.avatar || 0,
        league: getLeague(user.points || 0),
        joinDate: user.joinDate
    });
});

app.put('/api/user/profile', verifyToken, (req, res) => {
    const { name, theme, avatar } = req.body;
    const user = DB.users.find(u => u.id === req.userId);
    if (!user) return res.status(404).json({ error: 'User not found' });
    if (name) user.name = name;
    if (theme && THEMES[theme]) user.theme = theme;
    if (avatar !== undefined) user.avatar = avatar;
    saveDB();
    res.json({
        id: user.id,
        name: user.name,
        email: user.email,
        points: user.points || 0,
        streak: user.streak || 0,
        theme: user.theme || 'default',
        avatar: user.avatar || 0,
        league: getLeague(user.points || 0)
    });
});

app.get('/api/themes', (req, res) => {
    res.json(THEMES);
});

// ==================== LEAGUE PROGRESS ====================
app.get('/api/league/progress', verifyToken, (req, res) => {
    const user = DB.users.find(u => u.id === req.userId);
    if (!user) return res.status(404).json({ error: 'User not found' });
    
    const points = user.points || 0;
    const currentLeague = getLeague(points);
    
    const currentIndex = LEAGUES.findIndex(l => l.name === currentLeague.name);
    const nextLeague = LEAGUES[currentIndex + 1];
    
    let pointsToNext = 0;
    let progressToNext = 100;
    
    if (nextLeague) {
        const currentMin = currentLeague.minPoints;
        const nextMin = nextLeague.minPoints;
        pointsToNext = nextMin - points;
        progressToNext = Math.min(100, Math.round(((points - currentMin) / (nextMin - currentMin)) * 100));
    }
    
    res.json({
        currentLeague: currentLeague,
        nextLeague: nextLeague || null,
        pointsToNext: pointsToNext > 0 ? pointsToNext : 0,
        progressToNext: progressToNext
    });
});

// ==================== COURSES ====================
app.get('/api/courses', (req, res) => {
    res.json(DB.courses);
});

app.get('/api/courses/enrolled', verifyToken, (req, res) => {
    const enrolled = DB.enrollments.filter(e => e.userId === req.userId);
    const courses = enrolled.map(e => {
        const c = DB.courses.find(c => c.id === e.courseId);
        return { ...c, progress: e.progress || 0, quizScore: e.quizScore || 0 };
    });
    res.json(courses);
});

app.post('/api/courses/enroll', verifyToken, (req, res) => {
    const { courseId } = req.body;
    if (DB.enrollments.find(e => e.userId === req.userId && e.courseId === courseId)) {
        return res.status(400).json({ error: 'Already enrolled' });
    }
    DB.enrollments.push({
        id: uuidv4(),
        userId: req.userId,
        courseId,
        progress: 0,
        quizScore: 0,
        enrolledDate: new Date().toISOString()
    });
    saveDB();
    res.json({ success: true });
});

// ==================== PROGRESS ====================
app.get('/api/progress', verifyToken, (req, res) => {
    const enrolled = DB.enrollments.filter(e => e.userId === req.userId);
    const user = DB.users.find(u => u.id === req.userId);
    
    let totalHours = 0;
    enrolled.forEach(e => {
        if (e.progress > 0) {
            const course = DB.courses.find(c => c.id === e.courseId);
            if (course) {
                const hours = parseInt(course.duration) || 10;
                totalHours += Math.round((e.progress / 100) * hours);
            }
        }
    });
    
    const progressData = enrolled.map(e => {
        const c = DB.courses.find(c => c.id === e.courseId);
        return {
            courseTitle: c ? c.title : 'Unknown',
            progress: e.progress || 0,
            quizScore: e.quizScore || 0,
            completed: e.progress === 100
        };
    });
    const completed = progressData.filter(p => p.completed).length;
    const totalProgress = progressData.length > 0
        ? Math.round(progressData.reduce((sum, p) => sum + p.progress, 0) / progressData.length)
        : 0;

    res.json({
        courses: progressData,
        points: user ? user.points : 0,
        streak: user ? user.streak : 0,
        hoursLearned: totalHours,
        completedCourses: completed,
        totalProgress: totalProgress,
        league: user ? getLeague(user.points) : getLeague(0)
    });
});

// ==================== QUIZ ====================
app.get('/api/quiz/:courseId', verifyToken, (req, res) => {
    const course = DB.courses.find(c => c.id === req.params.courseId);
    if (!course) return res.status(404).json({ error: 'Course not found' });
    const quiz = course.quizQuestions || [];
    res.json(quiz.map(q => ({ question: q.question, options: q.options })));
});

app.post('/api/quiz/submit', verifyToken, (req, res) => {
    const { courseId, answers } = req.body;
    const course = DB.courses.find(c => c.id === courseId);
    if (!course) return res.status(404).json({ error: 'Course not found' });
    const quiz = course.quizQuestions || [];
    
    let score = 0;
    const results = quiz.map((q, i) => {
        const isCorrect = q.correct === answers[i];
        if (isCorrect) score++;
        return {
            question: q.question,
            correctAnswer: q.options[q.correct],
            userAnswer: q.options[answers[i]] || 'Not answered',
            isCorrect: isCorrect
        };
    });
    
    const percentage = (score / quiz.length) * 100;

    const user = DB.users.find(u => u.id === req.userId);
    let pointsEarned = 0;
    if (user) {
        pointsEarned = Math.round(percentage * 0.5);
        user.points = (user.points || 0) + pointsEarned;
        if (percentage >= 70) {
            user.streak = (user.streak || 0) + 1;
        }
        saveDB();
    }

    const enrollment = DB.enrollments.find(e => e.userId === req.userId && e.courseId === courseId);
    if (enrollment) {
        enrollment.quizScore = percentage;
        enrollment.progress = Math.min(100, Math.max(enrollment.progress || 0, percentage));
        saveDB();
    }

    DB.quizAttempts = DB.quizAttempts || [];
    DB.quizAttempts.push({
        id: uuidv4(),
        userId: req.userId,
        courseId,
        score,
        total: quiz.length,
        percentage,
        results: results,
        timestamp: new Date().toISOString()
    });
    saveDB();

    res.json({
        score,
        total: quiz.length,
        percentage,
        results: results,
        pointsEarned: pointsEarned,
        league: user ? getLeague(user.points) : null
    });
});

// ==================== AI TUTOR (LLAMA via GROQ) ====================
app.post('/api/ai-tutor', verifyToken, async (req, res) => {
    const { question } = req.body;
    
    if (!question) {
        return res.status(400).json({ error: 'Question is required' });
    }
    
    try {
        // Llama via Groq API
        const GROQ_API_KEY = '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';
        
        console.log('📤 Sending to Groq:', question);
        
        const groqResponse = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${GROQ_API_KEY}`
            },
            body: JSON.stringify({
               model: 'llama-3.3-70b-versatile',
                messages: [
                    { role: 'system', content: 'You are a helpful AI tutor. Answer questions clearly and in simple terms. Be friendly and encouraging.' },
                    { role: 'user', content: question }
                ],
                max_tokens: 500,
                temperature: 0.7
            })
        });
        
        console.log('📥 Groq Response Status:', groqResponse.status);
        
        const data = await groqResponse.json();
        console.log('📥 Groq Response Data:', JSON.stringify(data).substring(0, 300));
        
        if (data.choices && data.choices[0]) {
            const reply = data.choices[0].message.content;
            
            DB.messages = DB.messages || [];
            DB.messages.push({
                id: uuidv4(),
                userId: req.userId,
                question: question,
                response: reply,
                timestamp: new Date().toISOString()
            });
            saveDB();
            
            return res.json({ response: reply });
        }
        
        // Fallback responses
        const fallbackAnswers = {
            'python': '🐍 Python is a programming language. It is easy to learn and used for web development, data science, and AI.',
            'java': '☕ Java is an object-oriented programming language used for enterprise applications.',
            'web': '🌐 Web development involves HTML, CSS, and JavaScript.',
            'ai': '🤖 AI (Artificial Intelligence) is creating machines that can think and learn like humans.',
            'default': '💡 I can help with programming, AI, web development, data science, and cloud computing. Ask me anything!'
        };
        
        let fallbackResponse = fallbackAnswers.default;
        const lower = question.toLowerCase();
        for (const [key, value] of Object.entries(fallbackAnswers)) {
            if (lower.includes(key)) {
                fallbackResponse = value;
                break;
            }
        }
        
        DB.messages = DB.messages || [];
        DB.messages.push({
            id: uuidv4(),
            userId: req.userId,
            question: question,
            response: fallbackResponse,
            timestamp: new Date().toISOString()
        });
        saveDB();
        
        res.json({ response: fallbackResponse });
        
    } catch (error) {
        console.error('AI Tutor error:', error);
        res.json({ 
            response: "💡 I'm having trouble connecting. Please try again in a moment. 😊"
        });
    }
});

// ==================== COMMUNITY ====================
const COMMUNITY_POSTS = [
    {
        id: 'p1',
        userId: '1',
        userName: 'Sarah',
        userAvatar: 'https://ui-avatars.com/api/?name=Sarah&background=10b981&color=fff',
        content: 'Just completed the AI course! 🎉 The quizzes were really helpful!',
        likes: 24,
        comments: 8,
        timestamp: new Date().toISOString()
    }
];

app.get('/api/community/posts', (req, res) => { res.json(COMMUNITY_POSTS); });

app.post('/api/community/posts', verifyToken, (req, res) => {
    const { content } = req.body;
    const user = DB.users.find(u => u.id === req.userId);
    const post = {
        id: uuidv4(),
        userId: req.userId,
        userName: user ? user.name : 'Anonymous',
        userAvatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(user ? user.name : 'Anonymous')}&background=6366f1&color=fff`,
        content,
        likes: 0,
        comments: 0,
        timestamp: new Date().toISOString()
    };
    COMMUNITY_POSTS.unshift(post);
    res.json(post);
});

app.post('/api/community/posts/:id/like', (req, res) => {
    const post = COMMUNITY_POSTS.find(p => p.id === req.params.id);
    if (post) { post.likes++; res.json({ success: true, likes: post.likes }); }
    else { res.status(404).json({ error: 'Post not found' }); }
});

// ==================== SERVE FRONTEND ====================
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
    console.log('🚀 AI E-Learning Platform running on http://localhost:' + PORT);
    console.log('📚 Courses: ' + DB.courses.length);
    console.log('👥 Users: ' + DB.users.length);
    console.log('🤖 AI Tutor: Llama 3 (Groq) Enabled ✅');
});