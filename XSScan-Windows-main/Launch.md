# XSScan                                     
                                     
## **Set up**                                     

1) Launch your terminal and CD into the server directory

2) Run the following command: **mysql -u root -p < xsscan.sql** to create the necessary schema.

3) Navigate to ***xsscan-linux/server/middleware/databasecontroller.js*** and modify it to match your database credentials.

4) Navigate to ***xsscan-linux/server/QL_files*** and run **codeql pack install**

5) Install the relevant packages. CD to both the ***xsscan-linux/client*** and ***xsscan-linux/server*** and run **npm install**

6) Run npm start in both ***xsscan-linux/client*** and ***xsscan-linux/server*** directory. This will automatically launch your default browser to *http://localhost:3000*