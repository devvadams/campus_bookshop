# PRODUCT REQUIREMENTS DOCUMENT (PRD)

# Inventory Management System for Campus Bookshops with Predictive Restocking

**Case Study:** Federal University of Lafia (FULAFIA), Nigeria\
**Document Version:** 2.0\
**Project Type:** Undergraduate Final-Year Research and Software
Development Project\
**Application Type:** Full-Stack Web Application with Machine Learning
and Predictive Analytics\
**Development Approach:** API-Driven Architecture\
**Date:** December 2026

------------------------------------------------------------------------

# 1. Executive Summary

This Product Requirements Document defines the functional requirements,
technical specifications, system architecture, machine learning
components, user experience requirements and implementation strategy for
developing an **Inventory Management System for Campus Bookshops with
Predictive Restocking**, using Federal University of Lafia (FULAFIA) as
a case study.

The proposed system will be a modern, web-based inventory management
application designed to improve bookshop operations through automated
inventory tracking, sales management, demand forecasting and predictive
restocking.

The application will combine conventional inventory management
functionalities with machine learning techniques to help bookshop
personnel make informed decisions concerning stock replenishment.

The frontend will be developed using **Next.js (React.js) and Tailwind
CSS**, providing a responsive, interactive and accessible user
interface.

The backend will be developed using **Python and Django REST
Framework**, responsible for business logic, authentication, database
operations, inventory management, sales processing and communication
with the machine learning components.

The database will initially use **SQLite**, while the predictive
analytics components will be implemented using Pandas, NumPy and
Scikit-learn.

Three forecasting techniques will be investigated:

1.  Simple Moving Average (SMA).
2.  Weighted Moving Average (WMA).
3.  Linear Regression.

Their performance will be evaluated using Mean Absolute Error (MAE),
Mean Squared Error (MSE), Root Mean Squared Error (RMSE) and, where
appropriate, R-squared (R²).

The best-performing model will be selected based on experimental
evaluation and integrated into the predictive restocking workflow.

# 2. Product Vision

To develop a modern, intelligent and accessible inventory management
system that enables campus bookshops to manage their inventory
efficiently, analyse historical sales patterns, forecast future book
demand and make data-driven restocking decisions.

# 3. Problem Statement

Traditional inventory management practices in campus bookshops may
depend on manual registers, spreadsheets or basic inventory
applications.

These approaches can create operational challenges, including:

-   Inaccurate inventory records.
-   Difficulty monitoring available book quantities.
-   Delayed identification of low-stock products.
-   Limited analysis of historical sales patterns.
-   Inability to estimate future book demand systematically.
-   Overstocking and understocking.
-   Poorly informed purchasing and replenishment decisions.

Conventional inventory systems often focus on recording existing stock
rather than predicting future inventory requirements.

The proposed system addresses these challenges by integrating inventory
management, historical sales analysis, machine learning-based demand
forecasting and predictive restocking into a single web application.

# 4. Project Goals and Objectives

## 4.1 General Goal

To design and implement a modern web-based inventory management system
that incorporates machine learning-based demand forecasting to support
efficient inventory control and predictive restocking in campus
bookshops.

## 4.2 Specific Objectives

The system shall:

1.  Develop a centralised database for managing book inventory
    information.
2.  Implement secure user authentication and role-based access control.
3.  Enable authorised users to register books, categories and suppliers.
4.  Record sales transactions and automatically update inventory
    quantities.
5.  Monitor stock levels and identify books approaching their reorder
    points.
6.  Import and process historical bookstore sales data.
7.  Implement SMA, WMA and Linear Regression forecasting techniques.
8.  Compare forecasting models using appropriate performance evaluation
    metrics.
9.  Generate predictive restocking recommendations using forecast demand
    and inventory information.
10. Provide interactive dashboards, reports and data visualisations.
11. Develop a responsive and user-friendly interface accessible through
    modern web browsers.

# 5. Target Users and Stakeholders

  -----------------------------------------------------------------------
  User                                Responsibilities
  ----------------------------------- -----------------------------------
  System Administrator                Manage users, permissions and
                                      system configuration

  Bookshop Manager                    Supervise inventory, suppliers,
                                      forecasts and reports

  Inventory Officer                   Register books, manage stock and
                                      record stock movements

  Sales Officer                       Record sales and check book
                                      availability

  Researcher/Developer                Develop and evaluate forecasting
                                      models

  University Management               Review inventory and operational
                                      reports
  -----------------------------------------------------------------------

## 5.1 User Roles and Permissions

**Administrator** - Full system access. - User account management. -
Role and permission management. - System configuration.

**Bookshop Manager** - Manage books and suppliers. - Monitor
inventory. - Review sales reports. - Generate forecasts. - Review and
approve restocking recommendations.

**Inventory Officer** - Register and update books. - Record stock
receipts. - Manage stock adjustments. - Review inventory reports.

**Sales Officer** - Record sales. - View book availability. - Review
sales transactions.

# 6. Product Scope

## 6.1 In-Scope Features

The first version shall include:

-   Authentication and user management.
-   Role-based access control.
-   Interactive dashboard.
-   Book and category management.
-   Supplier management.
-   Inventory management.
-   Sales transaction management.
-   Stock movement tracking.
-   Historical sales data import.
-   Demand forecasting.
-   Forecast model comparison.
-   Predictive restocking recommendations.
-   Reports and data visualisation.
-   Audit logs.
-   Responsive user interface.

## 6.2 Out-of-Scope Features

The initial version will exclude:

-   Student-facing online book purchasing.
-   Online payment processing.
-   Native Android and iOS applications.
-   Automated supplier ordering.
-   Multi-branch warehouse management.
-   Barcode hardware integration.
-   Integration with university financial systems.

These features may be introduced in future versions.

# 7. Functional Requirements

## 7.1 Authentication and User Management

  -----------------------------------------------------------------------
  ID                      Requirement             Priority
  ----------------------- ----------------------- -----------------------
  FR-001                  Users shall log in      Must
                          using valid             
                          credentials.            

  FR-002                  Administrators shall    Must
                          create and manage user  
                          accounts.               

  FR-003                  The system shall        Must
                          implement role-based    
                          access control.         

  FR-004                  Users shall securely    Must
                          log out.                

  FR-005                  Protected pages and API Must
                          endpoints shall reject  
                          unauthorised requests.  

  FR-006                  Users shall be able to  Should
                          update their profile    
                          information.            
  -----------------------------------------------------------------------

## 7.2 Dashboard Management

The dashboard shall provide a visual overview of bookshop operations.

It shall display:

-   Total registered books.
-   Total available stock.
-   Total sales transactions.
-   Total revenue.
-   Low-stock books.
-   Books requiring replenishment.
-   Recent sales activities.
-   Weekly and monthly sales trends.
-   Best-selling books.
-   Forecasting performance summaries.

The dashboard should use interactive cards, charts and tables to
communicate important information.

## 7.3 Book Management

The system shall support creating, viewing, updating, searching and
deactivating book records.

Book attributes shall include:

-   Book ID.
-   ISBN.
-   Book title.
-   Author.
-   Publisher.
-   Category.
-   Format.
-   Purchase price.
-   Selling price.
-   Available quantity.
-   Reorder level.
-   Safety stock.
-   Supplier.
-   Date registered.

## 7.4 Inventory Management

The system shall:

-   Record initial stock quantities.
-   Update stock following confirmed sales.
-   Record new stock purchases.
-   Record stock adjustments.
-   Maintain inventory movement history.
-   Monitor stock levels.
-   Generate low-stock notifications.
-   Prevent sales exceeding available inventory.
-   Maintain an audit trail of important stock changes.

## 7.5 Sales Management

The system shall:

-   Record sales transactions.
-   Support multiple books within one transaction.
-   Calculate transaction totals.
-   Automatically deduct sold quantities from inventory.
-   Store transaction dates and quantities.
-   Generate sales history reports.
-   Allow authorised users to view previous transactions.

Sales shall use a transaction-header and transaction-item structure to
support multiple books per transaction.

## 7.6 Supplier Management

The system shall:

-   Register suppliers.
-   Store supplier contact details.
-   Associate suppliers with books.
-   Record supplier lead times.
-   Maintain purchase records.
-   Track outstanding purchase orders.

## 7.7 Historical Data Import

The system shall allow authorised users to upload historical sales data
in CSV or Excel format.

Requirements include:

-   Validate uploaded file formats.
-   Verify required columns.
-   Check missing and invalid values.
-   Identify duplicate transactions.
-   Display import summaries.
-   Report rejected records.
-   Preserve original imported records.
-   Prepare valid observations for forecasting.

## 7.8 Demand Forecasting

The system shall implement three forecasting techniques.

**Simple Moving Average (SMA)**

Estimates future demand using the average of previous demand
observations.

SMA = Sum of previous n demand observations / n.

**Weighted Moving Average (WMA)**

Estimates future demand by assigning different weights to previous
demand observations.

WMA = Sum of (weight × historical demand) / Sum of weights.

**Linear Regression**

Estimates the relationship between time and historical demand.

D̂ = β₀ + β₁t.

The system shall:

1.  Retrieve historical sales records.
2.  Aggregate demand by book and week.
3.  Prepare chronological training, validation and test datasets.
4.  Generate forecasts using the three methods.
5.  Evaluate forecasting performance.
6.  Compare model results.
7.  Identify the best-performing model.
8.  Save forecasting results.
9.  Present forecasts through interactive visualisations.

The system must not assume that a particular algorithm will always
perform best. Selection must be supported by experimental results.

## 7.9 Forecast Evaluation

The system shall calculate:

-   Mean Absolute Error (MAE).
-   Mean Squared Error (MSE).
-   Root Mean Squared Error (RMSE).
-   R-squared (R²), where appropriate.

The forecasting comparison interface shall display the evaluation
results in a structured table and visual charts.

MAE and RMSE shall be prioritised for interpreting forecast errors in
units of books.

## 7.10 Predictive Restocking

The system shall generate restocking recommendations using forecast
demand and inventory information.

**Reorder Point**

ROP = (Average Daily Demand × Supplier Lead Time) + Safety Stock.

**Inventory Position**

Inventory Position = On-hand Stock + Outstanding Orders − Backorders.

**Suggested Replenishment Quantity**

Suggested Quantity = max(0, Forecast Demand over Planning Horizon +
Safety Stock − Inventory Position).

The system shall:

-   Identify books requiring replenishment.
-   Display current stock levels.
-   Display forecast demand.
-   Calculate reorder points.
-   Calculate suggested replenishment quantities.
-   Explain why a book requires restocking.
-   Allow managers to accept, reject or modify recommendations.
-   Maintain recommendation history.

Forecast demand and supplier lead time must use consistent planning
periods.

# 8. Machine Learning and Data Requirements

## 8.1 Initial Dataset

The initial development dataset is the Nigerian-localised Bookstore
Sales dataset.

**Dataset file:** Bookstore_Sales_Nigeria.xlsx.

**Dataset characteristics:**

-   700 sales records.
-   16 attributes.
-   Book-specific sales transactions.
-   Historical transaction dates.
-   Book titles and authors.
-   Genres and formats.
-   Sales quantities.
-   Selling prices.
-   Revenue, cost and profit.
-   Nigerian-localised geographical fields.

The geographical fields are simulated replacements and must not be
presented as verified original customer locations.

## 8.2 Data Preprocessing

The data preparation pipeline shall:

1.  Load the dataset.
2.  Validate the required attributes.
3.  Convert transaction dates to datetime format.
4.  Identify missing values.
5.  Identify duplicate transactions.
6.  Aggregate sales into weekly book-level demand.
7.  Sort observations chronologically.
8.  Identify insufficient sales histories.
9.  Split data chronologically.
10. Fit learned preprocessing operations using training data only.

The test set shall remain isolated from model selection and
hyperparameter tuning.

## 8.3 Additional Inventory Data

The following attributes must be obtained or configured separately:

-   Opening stock.
-   Current stock.
-   Supplier lead time.
-   Safety stock.
-   Reorder level.
-   Outstanding purchase orders.
-   Stock receipt dates.

These attributes must not be falsely represented as fields contained in
the original dataset.

## 8.4 Dataset Suitability

Before final model development, the dataset shall be examined for:

-   Number of unique books.
-   Number of weekly observations per book.
-   Historical coverage.
-   Missing sales periods.
-   Repeated sales observations.
-   Suitability for chronological forecasting.

Books without sufficient historical data shall be flagged instead of
receiving unreliable forecasts.

# 9. Non-Functional Requirements

  -----------------------------------------------------------------------
  ID                      Requirement             Description
  ----------------------- ----------------------- -----------------------
  NFR-001                 Security                Secure authentication
                                                  and protected API
                                                  endpoints.

  NFR-002                 Performance             Common application
                                                  operations should
                                                  respond within
                                                  approximately three
                                                  seconds under normal
                                                  conditions.

  NFR-003                 Responsiveness          Interface shall support
                                                  desktop, tablet and
                                                  mobile screens.

  NFR-004                 Usability               Interfaces shall be
                                                  intuitive and
                                                  accessible.

  NFR-005                 Reliability             Inventory and sales
                                                  transactions must
                                                  remain consistent.

  NFR-006                 Maintainability         Application modules
                                                  shall follow a modular
                                                  architecture.

  NFR-007                 Scalability             Architecture shall
                                                  support future database
                                                  and application growth.

  NFR-008                 Data Integrity          Invalid quantities and
                                                  inconsistent records
                                                  shall be prevented.

  NFR-009                 Compatibility           Application shall
                                                  support modern
                                                  browsers.

  NFR-010                 Reproducibility         Forecasting experiments
                                                  shall document relevant
                                                  configurations and
                                                  random seeds.

  NFR-011                 Auditability            Important inventory
                                                  activities shall be
                                                  traceable.

  NFR-012                 Backup                  Database backups shall
                                                  be supported.
  -----------------------------------------------------------------------

# 10. Technology Stack

The application shall use a modern full-stack development architecture.

## 10.1 Frontend Technologies

  Technology          Purpose
  ------------------- ---------------------------------------------
  Next.js             React-based frontend framework
  React.js            Component-based user interface development
  Tailwind CSS        Utility-first styling and responsive design
  HTML5               Web page structure
  JavaScript (ES6+)   Frontend functionality
  TypeScript          Type safety for frontend development
  Recharts            Interactive charts and visualisations
  Lucide React        Interface icons
  React Hook Form     Form state management
  Zod                 Frontend form validation

Next.js shall be used as the primary frontend framework, with React.js
providing the component architecture.

Tailwind CSS shall be used to build a consistent, responsive and
maintainable design system.

## 10.2 Backend Technologies

  Technology              Purpose
  ----------------------- ------------------------------------------
  Python                  Backend programming and machine learning
  Django                  Backend web framework
  Django REST Framework   REST API development
  Django ORM              Database interaction
  SQLite                  Relational database
  Django Authentication   User authentication
  Django Permissions      Role-based access control

Django REST Framework shall expose the backend functionality through
structured REST API endpoints consumed by the Next.js frontend.

## 10.3 Machine Learning and Data Science Technologies

  Technology     Purpose
  -------------- -------------------------------------------------
  Pandas         Dataset manipulation and preparation
  NumPy          Numerical computations
  Scikit-learn   Linear Regression and evaluation
  Python         SMA, WMA and forecasting logic
  Matplotlib     Research charts and experimental visualisations

## 10.4 Development and Supporting Tools

  Tool                         Purpose
  ---------------------------- ------------------------------
  Visual Studio Code           Development environment
  Git                          Version control
  GitHub                       Source code repository
  Postman                      API testing
  Jupyter Notebook             Exploratory data analysis
  npm                          Frontend package management
  Python virtual environment   Backend dependency isolation

## 10.5 Technology Architecture Decision

The selected combination shall be:

-   Frontend: Next.js + React.js.
-   Styling: Tailwind CSS.
-   Backend: Python + Django REST Framework.
-   Database: SQLite.
-   Data processing: Pandas + NumPy.
-   Machine learning: Scikit-learn.
-   Charts: Recharts.

Next.js is the chosen React framework rather than implementing a
separate React application using a basic bundler. This provides a
structured application framework, routing and frontend development
conventions.

# 11. System Architecture

The application shall follow a decoupled frontend-backend architecture.

## 11.1 Presentation Layer

**Next.js + React + Tailwind CSS**

Responsibilities:

-   Render application pages.
-   Provide responsive layouts.
-   Display dashboards.
-   Handle form interactions.
-   Display inventory tables.
-   Render sales charts.
-   Present forecasting results.
-   Communicate with backend APIs.

## 11.2 API and Application Layer

**Python + Django REST Framework**

Responsibilities:

-   Handle API requests.
-   Authenticate users.
-   Enforce role-based permissions.
-   Manage books and suppliers.
-   Process sales transactions.
-   Manage inventory.
-   Handle data imports.
-   Execute business logic.
-   Communicate with forecasting services.
-   Return structured API responses.

## 11.3 Predictive Analytics Layer

**Pandas + NumPy + Scikit-learn**

Responsibilities:

-   Retrieve historical sales data.
-   Prepare time-series observations.
-   Generate SMA forecasts.
-   Generate WMA forecasts.
-   Train Linear Regression.
-   Evaluate forecasting performance.
-   Compare model results.
-   Generate demand predictions.
-   Support predictive restocking.

## 11.4 Data Layer

**SQLite + Django ORM**

Responsibilities:

-   Store users.
-   Store books.
-   Store categories.
-   Store suppliers.
-   Store sales.
-   Store stock movements.
-   Store purchase orders.
-   Store forecasts.
-   Store model evaluation results.
-   Store restocking recommendations.

## 11.5 Architecture Workflow

1.  The user interacts with the Next.js frontend.
2.  The frontend sends HTTP requests to Django REST Framework APIs.
3.  Django validates the request and checks permissions.
4.  Django ORM retrieves or updates database records.
5.  The forecasting service retrieves historical demand data when
    required.
6.  Pandas and NumPy prepare the observations.
7.  Scikit-learn and the custom forecasting functions generate
    predictions.
8.  Evaluation results are calculated.
9.  The predictive restocking service calculates replenishment
    recommendations.
10. Django returns structured JSON responses.
11. Next.js displays the results through tables, cards and charts.

# 12. Database Requirements

The application shall use a relational database implemented initially
with SQLite.

## 12.1 Proposed Database Tables

  Table                   Responsibility
  ----------------------- -------------------------------------
  User                    Authentication and user information
  Book                    Book information
  Category                Book classification
  Supplier                Supplier information
  Sale                    Sales transaction header
  SaleItem                Individual books sold
  StockMovement           Inventory changes
  PurchaseOrder           Replenishment orders
  PurchaseOrderItem       Books contained in purchase orders
  ForecastResult          Forecasting outputs
  ModelEvaluation         Forecasting performance
  RestockRecommendation   Replenishment recommendations
  AuditLog                User and inventory activities

## 12.2 Database Relationships

-   One category can contain many books.
-   One supplier can supply many books.
-   One sale can contain multiple sale items.
-   One book can appear in many sale items.
-   One book can have multiple stock movements.
-   One book can have multiple forecasting results.
-   Forecasting results can support restocking recommendations.
-   One purchase order can contain multiple purchase order items.

Database transactions shall be used to maintain consistency when sales
and inventory updates occur together.

# 13. User Interface and User Experience Requirements

The application shall follow a modern administrative dashboard design
approach.

## 13.1 Design Direction

The interface should be:

-   Clean and minimal.
-   Professional and consistent.
-   Responsive across screen sizes.
-   Accessible to non-technical users.
-   Easy to navigate.
-   Data-oriented.
-   Visually consistent across modules.

## 13.2 Design System

Tailwind CSS shall provide the foundation for the design system.

The design system shall define:

-   Colour palette.
-   Typography.
-   Spacing.
-   Border radii.
-   Shadows.
-   Buttons.
-   Input fields.
-   Tables.
-   Cards.
-   Navigation elements.
-   Dialogs and confirmation messages.
-   Loading states.
-   Empty states.
-   Error states.

A consistent visual hierarchy shall be maintained throughout the
application.

## 13.3 Main Application Layout

The application shall use:

**Sidebar Navigation** - Dashboard. - Books. - Categories. -
Inventory. - Sales. - Suppliers. - Purchases. - Demand Forecasting. -
Predictive Restocking. - Reports. - User Management. - Settings.

**Top Navigation Bar** - Page title. - Search functionality. -
Notifications. - User profile. - Account menu.

**Main Content Area** - Page-specific information. - Summary cards. -
Data tables. - Forms. - Charts. - Filters. - Pagination.

## 13.4 Dashboard Interface

The dashboard shall include:

-   Total books card.
-   Total inventory card.
-   Sales revenue card.
-   Low-stock alerts.
-   Restocking alerts.
-   Weekly sales chart.
-   Best-selling books.
-   Recent transactions.
-   Forecasting summary.

## 13.5 Book Management Interface

The book management page shall include:

-   Searchable book table.
-   Add book action.
-   Edit and view actions.
-   Category filters.
-   Stock quantity indicators.
-   Pagination.
-   Book details form.

## 13.6 Inventory Interface

The inventory page shall include:

-   Current stock levels.
-   Low-stock indicators.
-   Stock movement history.
-   Stock adjustment forms.
-   Stock receipt records.
-   Inventory filters.

## 13.7 Sales Interface

The sales interface shall support:

-   Book search.
-   Adding multiple books to a transaction.
-   Quantity selection.
-   Automatic price calculations.
-   Transaction confirmation.
-   Sales history.

## 13.8 Demand Forecasting Interface

The forecasting interface shall provide:

-   Book selection.
-   Forecast horizon selection.
-   Algorithm selection.
-   Compare-models functionality.
-   Historical demand chart.
-   Predicted demand chart.
-   Model performance comparison.
-   Forecast generation status.

## 13.9 Predictive Restocking Interface

The restocking interface shall display:

-   Book title.
-   Current stock.
-   Forecast demand.
-   Supplier lead time.
-   Reorder point.
-   Suggested order quantity.
-   Recommendation status.

Managers shall be able to review and approve recommendations.

## 13.10 User Experience Requirements

The interface shall:

-   Display meaningful success and error notifications.
-   Confirm destructive operations.
-   Validate forms before submission.
-   Provide loading indicators during API operations.
-   Support searchable and filterable data tables.
-   Provide clear empty states.
-   Display friendly API error messages.
-   Avoid unnecessary page reloads.
-   Maintain a consistent navigation experience.

# 14. API Requirements

The backend shall expose RESTful APIs for communication with the Next.js
frontend.

Proposed API groups:

  API endpoint              Purpose
  ------------------------- ----------------------------
  /api/auth/                Authentication
  /api/users/               User management
  /api/dashboard/           Dashboard summaries
  /api/books/               Book management
  /api/categories/          Category management
  /api/suppliers/           Supplier management
  /api/inventory/           Inventory operations
  /api/stock-movements/     Stock movement records
  /api/sales/               Sales transactions
  /api/purchases/           Purchase orders
  /api/imports/             Historical data imports
  /api/forecasts/           Demand forecasting
  /api/model-evaluations/   Model comparison
  /api/restocking/          Restocking recommendations
  /api/reports/             Reporting

All endpoints shall implement appropriate authentication, validation and
permission checks.

The API shall use JSON for normal request and response payloads, with
multipart form-data for file uploads.

# 15. Testing and Quality Assurance

The project shall undergo the following testing procedures.

## 15.1 Frontend Testing

Test:

-   Page rendering.
-   Form validation.
-   Navigation.
-   API integration.
-   Responsive layouts.
-   Interactive charts.
-   Loading and error states.

## 15.2 Backend Testing

Test:

-   API endpoints.
-   Authentication.
-   User permissions.
-   Book management.
-   Inventory calculations.
-   Sales processing.
-   Database relationships.
-   Data imports.

## 15.3 Machine Learning Testing

Test:

-   Data preprocessing.
-   Weekly demand aggregation.
-   SMA forecasting.
-   WMA forecasting.
-   Linear Regression.
-   Evaluation metrics.
-   Model comparison.
-   Forecast consistency.
-   Restocking calculations.

## 15.4 Integration Testing

Verify communication between:

-   Next.js and Django APIs.
-   Django and SQLite.
-   Django and forecasting functions.
-   Forecasting and restocking modules.
-   Sales and inventory modules.

## 15.5 User Acceptance Testing

Representative users shall test the main application workflows,
including book registration, sales recording, inventory monitoring and
predictive restocking.

# 16. Project Success Criteria

The project shall be considered successful when:

1.  Users can securely access the application.
2.  Administrators can manage users and permissions.
3.  Books and suppliers can be registered and managed.
4.  Sales transactions update inventory correctly.
5.  Stock movements are recorded.
6.  Historical sales data can be imported.
7.  The three forecasting techniques generate valid predictions where
    sufficient data exists.
8.  Forecasting metrics are calculated correctly.
9.  The forecasting models are compared consistently.
10. Predictive restocking recommendations are generated.
11. The frontend and backend communicate successfully.
12. Reports and dashboard visualisations display relevant information.
13. The application works across desktop and mobile browser sizes.
14. The research findings are documented and reproducible.

# 17. Project Implementation Phases

  Phase   Activities                      Expected Deliverable
  ------- ------------------------------- --------------------------------------
  1       Requirements analysis           Approved PRD and SRS
  2       Dataset exploration             Dataset analysis report
  3       System design                   Architecture and ERD
  4       Development environment setup   Next.js and Django foundation
  5       Authentication                  Secure login and user management
  6       Book management                 Book and category modules
  7       Supplier management             Supplier module
  8       Inventory management            Stock management module
  9       Sales management                Sales transaction module
  10      Data processing                 Data import and preparation pipeline
  11      Machine learning                SMA, WMA and Linear Regression
  12      Model evaluation                Experimental comparison
  13      Predictive restocking           Restocking recommendation module
  14      Frontend integration            Complete responsive interface
  15      Testing                         Tested application
  16      Documentation                   Completed Chapters One to Five
  17      Deployment and demonstration    Final project deliverable

# 18. Risks and Mitigation

  -----------------------------------------------------------------------
  Risk                                Mitigation
  ----------------------------------- -----------------------------------
  Insufficient historical sales data  Assess dataset suitability before
                                      model training

  Missing or inconsistent data        Implement validation and cleaning

  Forecasting errors                  Compare multiple models using
                                      chronological validation

  Data leakage                        Use appropriate time-series
                                      splitting

  Inventory inaccuracies              Maintain stock movement records

  Supplier lead-time uncertainty      Use verified values or documented
                                      assumptions

  Frontend/backend integration        Establish API contracts early
  problems                            

  Database limitations                Use SQLite for the prototype and
                                      design for future PostgreSQL
                                      migration

  Unauthorised access                 Implement authentication and
                                      role-based permissions

  Limited computing resources         Use lightweight forecasting
                                      techniques
  -----------------------------------------------------------------------

# 19. Assumptions and Constraints

1.  The initial historical dataset is available in CSV or Excel format.
2.  The dataset contains identifiable book titles, transaction dates and
    quantities.
3.  Inventory records will be maintained through the application.
4.  Supplier lead times and safety-stock values will be obtained or
    configured separately.
5.  The application will initially use SQLite.
6.  The application will be accessed through modern web browsers.
7.  The Nigerian-localised dataset is an adapted secondary dataset, not
    verified FULAFIA transaction data.
8.  Forecasting performance will depend on historical data quality and
    coverage.
9.  The project will initially operate as an academic prototype.

# 20. Future Enhancements

Future versions may include:

-   PostgreSQL database migration.
-   Barcode scanning.
-   Automated purchase orders.
-   SMS and email notifications.
-   Student-facing book availability portal.
-   Online payment integration.
-   Mobile application development.
-   Multi-campus inventory management.
-   Random Forest and XGBoost forecasting.
-   Seasonal forecasting models.
-   Advanced supplier analytics.
-   Integration with university management systems.

# 21. Project Deliverables

## 21.1 Academic Deliverables

1.  Chapter One -- Introduction.
2.  Chapter Two -- Literature Review.
3.  Chapter Three -- System Analysis, Model Design and Research
    Methodology.
4.  Chapter Four -- System Implementation, Testing, Results and
    Discussion.
5.  Chapter Five -- Summary, Conclusion and Recommendations.
6.  APA 7th edition references.
7.  Appendices containing source code, dataset documentation and
    experimental results.

## 21.2 Technical Deliverables

1.  Next.js frontend application.
2.  Tailwind CSS design system.
3.  Django REST Framework backend.
4.  SQLite database.
5.  Database models and migrations.
6.  Authentication and user management.
7.  Book and supplier management.
8.  Inventory management.
9.  Sales management.
10. Historical dataset import module.
11. Data preprocessing scripts.
12. SMA forecasting implementation.
13. WMA forecasting implementation.
14. Linear Regression implementation.
15. Forecast evaluation module.
16. Predictive restocking module.
17. Dashboard and reporting interface.
18. API documentation.
19. Test documentation.
20. Installation and user documentation.

# 22. Definition of Project Completion

The project shall be considered complete when:

-   All mandatory functional requirements have been implemented.
-   The Next.js frontend communicates successfully with the Django REST
    Framework backend.
-   Database operations are working correctly.
-   Bookshop inventory and sales operations are functional.
-   Historical sales data can be imported and processed.
-   All three forecasting techniques have been implemented.
-   Model evaluation has been conducted.
-   Predictive restocking recommendations are generated.
-   The application has undergone appropriate testing.
-   All five chapters of the academic report have been completed.
-   Source code, dataset information and experimental results are
    documented.

# 23. Final Product Definition

The final product will be a modern, full-stack, web-based inventory
management system that combines conventional bookshop operations with
machine learning-based demand forecasting and predictive restocking.

The application will use Next.js, React.js and Tailwind CSS to provide a
modern user experience, while Django REST Framework will manage backend
operations, database interactions and application business logic.

Python's data science ecosystem, particularly Pandas, NumPy and
Scikit-learn, will power the demand forecasting and predictive analytics
components.

The system's primary contribution will be the integration of inventory
management and comparative demand forecasting into a unified workflow
that supports more informed stock replenishment decisions in campus
bookshops.
