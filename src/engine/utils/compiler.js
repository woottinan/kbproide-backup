export default {
  parseError: (err) => {
    return new Promise((resolve, reject) => {
      const toText = (value) => {
        if (!value) return "";
        if (typeof value === "string") return value;
        if (value && typeof value === "object") {
          const chunks = [
            value.stderr,
            value.stdout,
            value.message,
            value.error,
          ]
            .filter(Boolean)
            .map(String);
          if (chunks.length) return chunks.join("\n");
        }
        return String(value);
      };

      const rawText = toText(err).replace(/\r/g, "");
      if (!rawText.trim()) {
        reject(`no parseable error text`, err);
        return;
      }

      const lines = rawText
        .split("\n")
        .map((v) => v.trim())
        .filter(Boolean);
      const fromUserApp = lines
        .filter((v) => v.includes("user_app.cpp"))
        .map((v) =>
          v.includes("user_app.cpp:") ? v.split("user_app.cpp:")[1] : v
        );

      const fromSketch = lines
        .filter((v) => v.includes("sketch.cpp"))
        .map((v) =>
          v.includes("sketch.cpp:") ? v.split("sketch.cpp:")[1] : v
        );

      let errors = [];
      if (fromUserApp.length) {
        errors = fromUserApp;
      } else if (fromSketch.length) {
        errors = fromSketch;
      } else {
        errors = lines
          .filter(
            (v) =>
              /error|fatal|failed|could not|permission denied|access is denied|not found|not declared|No serial data received|No drive to deploy|cannot open|avrdude:|stk500_recv|stk500_getsync|programmer is not responding|not in sync|ser_open/i.test(
                v
              ) && !/^Command failed:/i.test(v)
          )
          .slice(0, 6);

        if (!errors.length) {
          errors = [lines[0]];
        }
      }

      Vue.prototype.$global.$emit("compiler-error", errors);
      resolve(errors);
    });
  },
};
