---
title: "Java Reference vs Go Pointer: The Mental Model That Made It Click for Me"
date: 2026-10-11
status: post
category: Backend Engineering
excerpt: "A practical comparison of Java references and Go pointers, focusing on assignment, mutation, and how values move through a program."
lang: en
---

Here's the puzzle that usually makes me pause. A Java method can change a user's name, yet the same method can't replace my user with a new one. Both lines start with the same variable. Why does only one change stick?

I like to put a print statement on the caller's side. It forces me to say exactly which value I expect to see when the function returns.

## 1. Try both assignments in Java

```java
class User {
    String name;
    User(String name) { this.name = name; }
}

static void edit(User u) {
    u.name = "Minh";
    u = new User("An");
}

static void demo() {
    User original = new User("Bao");
    edit(original);
    System.out.println(original.name); // Minh
}
```

**Input:** a variable named `original` referring to a user named Bao. **Output:** Minh.

When `edit` starts, its local parameter `u` holds a copy of the reference in `original`. Both references lead to the same user. Writing `u.name` changes a field on that shared object, so the caller sees Minh.

The next line creates a second user and stores its reference in the local variable `u`. Who else got that new reference? Nobody. On return, `original` still leads to the first user. That's what Java's pass-by-value rule means for an object argument: the value copied into the parameter is a reference. [Java method arguments](https://docs.oracle.com/javase/tutorial/java/javaOO/arguments.html)

## 2. Try a Go struct value first

```go
type User struct {
    Name string
}

func rename(u User) {
    u.Name = "Minh"
}

func demo() {
    original := User{Name: "Bao"}
    rename(original)
    fmt.Println(original.Name) // Bao
}
```

Here `u` is a copy of the struct itself. Its `Name` field starts out containing the same string value as the caller's field. Assigning a different string updates the copy. By the time I print `original.Name`, that copy is already out of the picture.

This example uses one string field on purpose. Copying a struct is shallow. If it contained a pointer, copying that field would copy the pointer value, and both copies could still reach the same underlying data.

## 3. Give the Go function a pointer

```go
func edit(u *User) {
    u.Name = "Minh"
    u = &User{Name: "An"}
}

func demoPointer() {
    original := User{Name: "Bao"}
    edit(&original)
    fmt.Println(original.Name) // Minh
}
```

`&original` takes the address of the caller's struct. The parameter type `*User` says the function receives a pointer to a user. Go lets us write `u.Name` as shorthand for `(*u).Name`, so the first assignment writes directly to the caller's struct. [Go pointers](https://go.dev/tour/moretypes/1)

The pointer value itself was still copied into `u`. Pointing that local copy at An leaves the caller's struct named Minh. If the intended operation is to replace the contents of that struct, the spelling is `*u = User{Name: "An"}`. That small star changes the destination of the write.

In the Go pointer example, the arrow from `original` below identifies the caller’s struct. The arrow from `u` shows which struct the pointer currently addresses. In Java, both arrows represent references.

```mermaid
flowchart TB
    accTitle: Where the caller and parameter point during edit
    accDescr: In both pointer-like examples, original and u initially reach the same user. After changing the name to Minh and rebinding u, original still reaches Minh while u reaches An.
    subgraph before["After changing the name"]
        caller1["original"] --> shared(["User: Minh"])
        param1["u"] --> shared
    end
    subgraph after["After rebinding u"]
        caller2["original"] --> first(["User: Minh"])
        param2["u"] --> second(["User: An"])
    end
```

## 4. Predict what the caller will print

| Argument passed          | Assignment inside the function | Caller's name afterward |
| ------------------------ | ------------------------------ | ----------------------- |
| Java reference to Bao    | `u.name = "Minh"`              | Minh                    |
| Java reference to Bao    | `u = new User("An")`           | Bao                     |
| Go struct containing Bao | `u.Name = "Minh"`              | Bao                     |
| Go pointer to Bao        | `*u = User{Name: "An"}`        | An                      |

Each row starts fresh with Bao. The two questions I use are “What did the parameter receive a copy of?” and “Where does the left side of this assignment write?” Once I can answer both, I usually know what the print statement will say.
