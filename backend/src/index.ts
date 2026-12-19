import { app } from "./app";
import { env } from "./config/env";

app.listen(env.PORT, () => {
  console.log(`StudyBuddy backend listening on http://localhost:${env.PORT}`);
});
