<script setup lang="ts">
import { ref } from "vue";
import { authClient } from "./auth-client";

const session = authClient.useSession();

const email = ref("test@test.com");
const password = ref("password123!");
const signUpName = ref("Original Name");
const newName = ref("");
const authError = ref("");

async function signUp() {
  authError.value = "";
  const { error } = await authClient.signUp.email({
    email: email.value,
    password: password.value,
    name: signUpName.value,
  });
  if (error) authError.value = error.message ?? "Sign up failed";
}

async function signIn() {
  authError.value = "";
  const { error } = await authClient.signIn.email({
    email: email.value,
    password: password.value,
  });
  if (error) authError.value = error.message ?? "Sign in failed";
}

async function updateNameOnServer() {
  await fetch("/api/update-name", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ name: newName.value }),
  });
}

async function updateName() {
  await updateNameOnServer();
  // Re-fetch the session — you'd expect useSession() to reflect the new name.
  await authClient.getSession({ fetchOptions: { throw: true } });
}

async function updateNameWithWorkaround() {
  await updateNameOnServer();
  await authClient.getSession({
    fetchOptions: {
      throw: true,
      onSuccess: (ctx: any) => {
        const atom = (authClient as any).$store.atoms.session;
        atom?.set({
          ...atom.get(),
          data: ctx.data,
          isPending: false,
          isRefetching: false,
        });
      },
    },
  });
}
</script>

<template>
  <div v-if="!session.data">
    <h2>Sign in</h2>
    <label>Name (only for signup)<input v-model="signUpName" /></label><br />
    <label>Email <input v-model="email" /></label><br />
    <label>Password <input v-model="password" type="password" /></label><br />
    <button @click="signUp">Sign Up</button>
    <button @click="signIn">Sign In</button>
    <p v-if="authError" style="color: red">{{ authError }}</p>
  </div>

  <div v-else>
    <h1>Hello {{ session.data.user.name }}</h1>
    <label>New name <input v-model="newName" /></label>
    <button @click="updateName">Update name (without workaround)</button>
    <button @click="updateNameWithWorkaround">
      Update name (with workaround)
    </button>

    <hr />
    <details open>
      <summary><strong>How to reproduce</strong></summary>
      <ol>
        <li>Sign up with the pre-filled credentials.</li>
        <li>Enter a new name and click "Update name".</li>
        <li>Observe: the greeting above still shows the <em>old</em> name.</li>
      </ol>
      <p>
        <strong>Expected:</strong> <code>getSession()</code> should cause
        <code>useSession()</code> to reflect the updated name.
      </p>
    </details>
  </div>
</template>
