const https = require('https');

const BASE_URL = 'https://jsonplaceholder.typicode.com';

const sortPostsByTitleLength = (posts) =>
  [...posts].sort((a, b) => b.title.length - a.title.length);

const sortCommentsByAuthor = (comments) =>
  [...comments].sort((a, b) => a.name.localeCompare(b.name));

const pickUserFields = (users) =>
  users.map(({ id, name, username, email, phone }) => ({
    id,
    name,
    username,
    email,
    phone,
  }));

const filterIncompleteTodos = (todos) =>
  todos.filter((todo) => !todo.completed);

function requestWithCallback(endpoint, callback) {
  https
    .get(`${BASE_URL}${endpoint}`, (res) => {
      let raw = '';
      res.on('data', (chunk) => {
        raw += chunk;
      });
      res.on('end', () => {
        try {
          callback(null, JSON.parse(raw));
        } catch (err) {
          callback(err);
        }
      });
    })
    .on('error', (err) => callback(err));
}

function getSortedPostsCallback(callback) {
  requestWithCallback('/posts', (err, posts) => {
    if (err) return callback(err);
    callback(null, sortPostsByTitleLength(posts));
  });
}

function getSortedCommentsCallback(callback) {
  requestWithCallback('/comments', (err, comments) => {
    if (err) return callback(err);
    callback(null, sortCommentsByAuthor(comments));
  });
}

function requestWithPromise(endpoint) {
  return fetch(`${BASE_URL}${endpoint}`).then((res) => {
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
  });
}

function getUsersPromise() {
  return requestWithPromise('/users').then(pickUserFields);
}

function getIncompleteTodosPromise() {
  return requestWithPromise('/todos').then(filterIncompleteTodos);
}

async function requestAsync(endpoint) {
  const res = await fetch(`${BASE_URL}${endpoint}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

async function getSortedPostsAsync() {
  const posts = await requestAsync('/posts');
  return sortPostsByTitleLength(posts);
}

async function getSortedCommentsAsync() {
  const comments = await requestAsync('/comments');
  return sortCommentsByAuthor(comments);
}

async function getUsersAsync() {
  const users = await requestAsync('/users');
  return pickUserFields(users);
}

async function getIncompleteTodosAsync() {
  const todos = await requestAsync('/todos');
  return filterIncompleteTodos(todos);
}

getSortedPostsCallback((err, data) => {
  if (err) return console.error(err);
  console.log('Callback /posts:', data.slice(0, 3));
});

getSortedCommentsCallback((err, data) => {
  if (err) return console.error(err);
  console.log('Callback /comments:', data.slice(0, 3));
});

getUsersPromise()
  .then((data) => console.log('Promise /users:', data.slice(0, 3)))
  .catch(console.error);

getIncompleteTodosPromise()
  .then((data) => console.log('Promise /todos:', data.slice(0, 3)))
  .catch(console.error);

async function runAsyncDemo() {
  try {
    const [posts, comments, users, todos] = await Promise.all([
      getSortedPostsAsync(),
      getSortedCommentsAsync(),
      getUsersAsync(),
      getIncompleteTodosAsync(),
    ]);

    console.log('Async /posts:', posts.slice(0, 3));
    console.log('Async /comments:', comments.slice(0, 3));
    console.log('Async /users:', users.slice(0, 3));
    console.log('Async /todos:', todos.slice(0, 3));
  } catch (err) {
    console.error(err);
  }
}

runAsyncDemo();