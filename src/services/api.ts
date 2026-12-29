import { graphqlRequest } from "./graphql";
export type TodoItem = { id: string; content: string; done: boolean };
export type TodoList = { id: string; title: string; todos?: TodoItem[] };

export const authApi = {
  signIn: async (username: string, password: string) => (await graphqlRequest<{ signIn: string }>(`mutation SignIn($username: String!, $password: String!) { signIn(username: $username, password: $password) }`, { username, password })).signIn,
  signUp: async (username: string, password: string) => (await graphqlRequest<{ signUp: string }>(`mutation SignUp($username: String!, $password: String!) { signUp(username: $username, password: $password) }`, { username, password })).signUp,
  changePassword: async (oldPassword: string, newPassword: string, token: string) => (await graphqlRequest<{ changePassword: boolean }>(`mutation ChangePassword($oldPassword: String!, $newPassword: String!) { changePassword(oldPassword: $oldPassword, newPassword: $newPassword) }`, { oldPassword, newPassword }, token)).changePassword,
  deleteAccount: async (token: string) => (await graphqlRequest<{ deleteUser: boolean }>(`mutation DeleteUser { deleteUser }`, {}, token)).deleteUser,
};
export const listsApi = {
  all: async (username: string, token: string) => (await graphqlRequest<{ todoLists: TodoList[] }>(`query TodoLists($username: String!) { todoLists(username: $username) { id title todos { id content done } } }`, { username }, token)).todoLists,
  create: async (title: string, username: string, token: string) => (await graphqlRequest<{ createTodoList: TodoList }>(`mutation CreateTodoList($title: String!, $username: String!) { createTodoList(title: $title, username: $username) { id title } }`, { title, username }, token)).createTodoList,
  update: async (id: string, title: string, token: string) => (await graphqlRequest<{ updateTodoList: TodoList }>(`mutation UpdateTodoList($id: ID!, $title: String!) { updateTodoList(id: $id, title: $title) { id title } }`, { id, title }, token)).updateTodoList,
  remove: async (id: string, token: string) => (await graphqlRequest<{ deleteTodoList: boolean }>(`mutation DeleteTodoList($id: ID!) { deleteTodoList(id: $id) }`, { id }, token)).deleteTodoList,
};
export const todosApi = {
  all: async (todoListId: string, token: string) => (await graphqlRequest<{ todos: TodoItem[] }>(`query Todos($todoListId: ID!) { todos(todoListId: $todoListId) { id content done } }`, { todoListId }, token)).todos,
  create: async (content: string, todoListId: string, token: string) => (await graphqlRequest<{ createTodo: TodoItem }>(`mutation CreateTodo($content: String!, $todoListId: ID!) { createTodo(content: $content, todoListId: $todoListId) { id content done } }`, { content, todoListId }, token)).createTodo,
  update: async (id: string, content: string, done: boolean, token: string) => (await graphqlRequest<{ updateTodo: TodoItem }>(`mutation UpdateTodo($id: ID!, $content: String!, $done: Boolean!) { updateTodo(id: $id, content: $content, done: $done) { id content done } }`, { id, content, done }, token)).updateTodo,
  remove: async (id: string, token: string) => (await graphqlRequest<{ deleteTodo: boolean }>(`mutation DeleteTodo($id: ID!) { deleteTodo(id: $id) }`, { id }, token)).deleteTodo,
};
