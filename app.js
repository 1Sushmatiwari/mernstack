const file = require("fs");
require("dotenv").config();
const express = require("express");
const connectToDatabase = require("./database");
const Book = require("./model/bookmodel");
const { multer, storage } = require("./middleware/multerconfig");
const upload = multer({ storage: storage });
const cors = require("cors");

const app = express();
const PORT = process.env.PORT;
const URL = `http://localhost:${PORT}/`;
app.use(express.json()); // for parsing application/json

connectToDatabase();
app.use(
  cors({
    origin: [
      "https://mernfrontend-gamma.vercel.app",
      "mernfrontend-sushma-tiwaris-projects.vercel.app",
      "https://mernfrontend-i075pw5tu-sushma-tiwaris-projects.vercel.app",
      "http://localhost:5173/",
    ],
  })
);
const BASE_URL = "https://mernstack-1-qmyb.onrender.com";
app.get("/", (req, res) => {
  res.status(400).json({ message: "how are u" });
});

//

// all read
app.get("/book", async (req, res) => {
  const books = await Book.find(); // return array ma garxa
  res.status(200).json({
    message: "Books fetched successfully",
    data: books,
  });
});

// single read
app.get("/book/:id", async (req, res) => {
  const id = req.params.id;
  const book = await Book.findById(id); // return object garxa

  if (!book) {
    res.status(404).json({
      message: "Nothing found",
    });
  } else {
    res.status(200).json({
      message: "Single Book Fetched Successfully",
      data: book,
    });
  }
});

// // create book
// app.post("/book", upload.single("bookCover"), async (req, res) => {
//   let filename;
//   if (!req.file) {
//     filename =
//       "https://www.pexels.com/photo/relaxing-beachside-scene-with-umbrellas-and-swimmers-33023001/";
//   } else {
//     filename = "http://localhost:3000" + req.file.filename;
//   }
//   const {
//     bookName,
//     bookPrice,
//     authorName,
//     publication,
//     publishedAt,
//     isbnNumber,
//   } = req.body;
//   console.log(req.body);

//   try {
//     const book = await Book.create({
//       bookName,
//       bookPrice,
//       authorName,
//       publication,
//       publishedAt,
//       isbnNumber,
//       imageUrl: req.file.filename,
//     });
//     res.status(201).json({
//       message: "book created successfully",
//       data: book,
//     });
//   } catch (error) {
//     res.status(500).json({
//       message: "error creating book",
//       error: error.message,
//     });
//   }
// });
app.post("/book", upload.single("bookCover"), async (req, res) => {
  let filename;

  if (!req.file) {
    filename =
      "https://www.pexels.com/photo/relaxing-beachside-scene-with-umbrellas-and-swimmers-33023001/";
  } else {
    filename = URL + req.file.filename;
  }

  const {
    bookName,
    bookPrice,
    authorName,
    publication,
    publishedAt,
    isbnNumber,
  } = req.body;

  try {
    const book = await Book.create({
      bookName,
      bookPrice,
      authorName,
      publication,
      publishedAt,
      isbnNumber,
      imageUrl: filename, // ✅ don’t use req.file.filename directly
    });

    res.status(201).json({
      message: "Book created successfully",
      data: book,
    });
  } catch (error) {
    console.error(error); // shows real error in terminal
    res.status(500).json({
      message: "Error creating book",
      error: error.message,
    });
  }
});

//delete operation
app.delete("/book/:id", async (req, res) => {
  const id = req.params.id;

  try {
    const book = await Book.findById(id);

    if (!book) {
      return res.status(404).json({
        message: "Book not found",
      });
    }

    // Delete image file only if it's stored locally (not placeholder or external link)
    if (book.imageUrl && book.imageUrl.startsWith(BASE_URL)) {
      const imagePath = book.imageUrl.slice(BASE_URL.length + 1);
      fs.unlink(`storage/${imagePath}`, (err) => {
        if (err) console.error("Error deleting file:", err);
        else console.log("Image file deleted successfully");
      });
    }
    // Delete book from DB
    await Book.findByIdAndDelete(id);

    res.status(200).json({
      message: "Book Deleted Successfully",
    });
  } catch (error) {
    console.error("Error deleting book:", error);
    res.status(500).json({
      message: "Something went wrong",
    });
  }
});

// update operation
app.patch("/book/:id", upload.single("image"), async (req, res) => {
  const id = req.params.id; // kun book update garney id ho yo
  const {
    bookName,
    bookPrice,
    authorName,
    publishedAt,
    publication,
    isbnNumber,
  } = req.body;
  const oldDatas = await Book.findById(id);
  if (!oldDatas) {
    return res.status(404).json({ message: "Book not found" });
  }

  let fileName = oldDatas.imageUrl;

  if (req.file) {
    // delete old file if it was not a placeholder image
    if (oldDatas.imageUrl && oldDatas.imageUrl.startsWith(BASE_URL)) {
      const oldImagePath = oldDatas.imageUrl.slice(BASE_URL.length + 1);
      fs.unlink(`storage/${oldImagePath}`, (err) => {
        if (err) console.log("Error deleting old file:", err);
        else console.log("Old file deleted successfully");
      });
    }

    // save new file path
    fileName = `${BASE_URL}/${req.file.filename}`;
  }

  await Book.findByIdAndUpdate(id, {
    bookName,
    bookPrice,
    authorName,
    publication,
    publishedAt,
    isbnNumber,
    imageUrl: fileName, //  update image URL if changed
  });

  res.status(200).json({
    message: "Book Updated Successfully",
  });
});
app.use(express.static("./storage/"));
app
  .listen(PORT)
  .on("listening", () => {
    console.log(`Nodejs Server is running on port ${PORT}`);
  })
  .on("error", (err) => {
    if (err.code === "EADDRINUSE") {
      console.error(`Couldn't start server on port: ${PORT}`);
    } else {
      console.error(`Couldn't start the server: ${err}`);
    }
  });
//delete operation
app.delete("/book/:id", async (req, res) => {
  const id = req.params.id;

  try {
    const book = await Book.findById(id);

    if (!book) {
      return res.status(404).json({
        message: "Book not found",
      });
    }

    // Delete image file only if it's stored locally (not placeholder or external link)
    if (book.imageUrl && book.imageUrl.startsWith("http://localhost:3000/")) {
      const localHostUrlLength = "http://localhost:3000/".length;
      const imagePath = book.imageUrl.slice(localHostUrlLength);

      fs.unlink(`storage/${imagePath}`, (err) => {
        if (err) {
          console.error("Error deleting file:", err);
        } else {
          console.log("Image file deleted successfully");
        }
      });
    }

    // Delete book from DB
    await Book.findByIdAndDelete(id);

    res.status(200).json({
      message: "Book Deleted Successfully",
    });
  } catch (error) {
    console.error("Error deleting book:", error);
    res.status(500).json({
      message: "Something went wrong",
    });
  }
});
