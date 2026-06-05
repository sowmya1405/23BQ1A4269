export const Log = async (
  stack: string,
  level: string,
  packageName: string,
  message: string
) => {
  try {
    const response = await fetch(
      "http://4.224.186.213/evaluation-service/logs",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization:
            "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJNYXBDbGFpbXMiOnsiYXVkIjoiaHR0cDovLzIwLjI0NC41Ni4xNDQvZXZhbHVhdGlvbi1zZXJ2aWNlIiwiZW1haWwiOiIyM2JxMWE0MjY5QHZ2aXQubmV0IiwiZXhwIjoxNzgwNjQxNzI1LCJpYXQiOjE3ODA2NDA4MjUsImlzcyI6IkFmZm9yZCBNZWRpY2FsIFRlY2hub2xvZ2llcyBQcml2YXRlIExpbWl0ZWQiLCJqdGkiOiI5ZGI3NjI3MC1kMjc4LTQ5MmMtYWMzYy1lZGViOTE4NDk1OTgiLCJsb2NhbGUiOiJlbi1JTiIsIm5hbWUiOiJzb3dteWEganVqanVyaSIsInN1YiI6IjY0YmNlYmQ0LWQxZDYtNDM3ZC1iNmU2LTAwYzMwZjUzMDA0NiJ9LCJlbWFpbCI6IjIzYnExYTQyNjlAdnZpdC5uZXQiLCJuYW1lIjoic293bXlhIGp1amp1cmkiLCJyb2xsTm8iOiIyM2JxMWE0MjY5IiwiYWNjZXNzQ29kZSI6IlFRZEVZeSIsImNsaWVudElEIjoiNjRiY2ViZDQtZDFkNi00MzdkLWI2ZTYtMDBjMzBmNTMwMDQ2IiwiY2xpZW50U2VjcmV0IjoiSkVEaHBHQWp6ZlJ6dFpNeCJ9.heSdc629ZWsAZJi-RNnffMNxXZL5UBDYg4_bx-3jUVQ",
        },
        body: JSON.stringify({
          stack,
          level,
          package: packageName,
          message,
        }),
      }
    );

    const data = await response.json();
    console.log("Log Success:", data);
    return data;
  } catch (error) {
    console.error("Log Error:", error);
  }
};