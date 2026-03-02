#dispatch

For reference 
All features are done in a feature branch

The current repo structure is  (where feature n is supposed to be a good description )

```mermaid
graph TD
    main --> dev
    dev --> dispatch-dev
    dispatch-dev --> dispatch/feature1
    dispatch-dev --> dispatch/feature2
    dispatch-dev --> dispatch/feature3
```
In entirety the repo looks similar to this 

```mermaid
graph TD
    main --> dev

    %% Dispatch Development Branches
    dev --> dispatch-dev
    dispatch-dev --> dispatch/feature

    %% User Development Branches
    dev --> user-dev
    user-dev --> user/feature

    %% FieldOps Development Branches
    dev --> fieldOps-dev
    fieldOps-dev --> fieldOps/feature
```
# Repo rules 
- Dont mess with someone elses branch unless you are both aware 
-  For our group safety merges into dispatch-dev need to be done using pull requests 
	- If you dont know how ask first please 
	- Can ask me to review pull request / someone involved 
	- Being if i make something in back end specifically for front end i can ask front end if this resolved their issue 
- Please be strict in your reviews not nit picky but don't review and immediately agree 

- Any other rules you guys want is welcome too.