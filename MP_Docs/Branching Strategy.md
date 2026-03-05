# Branching Strategy for Accounts team

The Accounts team will be working on three main branches, namely
 1) ***accounts-main***
 2) ***accounts-main-dev***
 3) ***accounts-main-testing***

*Individuals can create other temporary "feature-branches" for features and experimentation. These branches will then be merged back into the parent branches or disregarded*

### ***accounts-main***

This branch will contain the functional and tested code of the account system, both back and front-end. It is from this branch that code will be integrated with the rest of the system and pushed to the ***main*** branch.
Code is added to this branch by means of a pull request from ***accounts-main-testing***. Pull requests will be accepted or rejected by integration or the team lead.

### ***accounts-main-dev***

This is the main working branch. New code features for front and backend will be developed on this branch, or on dedicated "feature-branches" that use ***accounts-main-dev*** as their source.
Once code on ***accounts-main-dev*** is complete, it is pushed to ***accounts-main-testing***.

### ***accounts-main-testing***

Complete code is added to this branch where it is thoroughly tested, mainly through the use of unit tests. Any errors that get picked up during testing are logged as errors (as GitHub issues) and the persons responsible for writing the code will make necessary changes/fixes, before resubmitting code for testing (by marking the error issue as resolved and logging an issue with a request for retesting). 
Once code is tested and declared functional, a pull request is made to add the files to ***accounts-main***.