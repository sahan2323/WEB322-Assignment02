/********************************************************************************
* WEB322 – Assignment 02
*
* I declare that this assignment is my own work in accordance with Seneca's
* Academic Integrity Policy:
*
* https://www.senecapolytechnic.ca/about/policies/academic-integrity-policy.html
*
* Name: Sahan Vimukthi Hewa Gallage    Student ID: 178061230   Date: 2025-11-07
*
********************************************************************************/

const express = require("express");
const path = require("path");
const app = express();
const PORT = process.env.PORT || 8080;

const projectData = require("./modules/projects");

// view engine and views folder (required for Vercel & local)
app.set('views', __dirname + '/views');
app.set('view engine', 'ejs');

// static files
app.use(express.static('public'));

projectData.initialize()
  .then(() => {

    // Home page -> render home.ejs
    app.get("/", (req, res) => {
      res.render("home", { page: "/" });
    });

    // About page -> render about.ejs
    app.get("/about", (req, res) => {
      res.render("about", { page: "/about" });
    });

    // Projects list: supports ?sector=...
    app.get("/solutions/projects", (req, res) => {
      const sector = req.query.sector;
      if (sector) {
        projectData.getProjectsBySector(sector)
          .then((matches) => {
            // Render projects.ejs with matches
            res.render("projects", { projects: matches, page: "/solutions/projects" });
          })
          .catch((err) => {
            // No projects for sector -> custom 404 with message
            res.status(404).render("404", { page: "", message: `No projects found for sector: ${sector}` });
          });
      } else {
        projectData.getAllProjects()
          .then((projects) => {
            res.render("projects", { projects: projects, page: "/solutions/projects" });
          })
          .catch((err) => {
            res.status(500).render("404", { page: "", message: "Error loading projects." });
          });
      }
    });

    // Project details by id
    app.get("/solutions/projects/:id", (req, res) => {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(404).render("404", { page: "", message: `Invalid project id: ${req.params.id}` });
      }

      projectData.getProjectById(id)
        .then((project) => {
          res.render("project", { project: project, page: "" });
        })
        .catch((err) => {
          res.status(404).render("404", { page: "", message: `No project found for id: ${id}` });
        });
    });

    // Catch-all for undefined routes -> custom 404
    app.use((req, res) => {
      res.status(404).render("404", { page: "", message: "I'm sorry, we're unable to find what you're looking for." });
    });

    app.listen(PORT, () => {
      console.log(`Server is listening on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Failed to initialize the project data:", err);
  });
